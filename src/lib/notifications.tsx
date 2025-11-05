'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { getMessaging, getToken, onMessage } from 'firebase/messaging'
import app from './firebase'
import { notificationService, type Notification } from './database'
import { useAuth } from './auth'

interface NotificationContextType {
  notifications: Notification[]
  unreadCount: number
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  requestPermission: () => Promise<boolean>
  permissionGranted: boolean
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [permissionGranted, setPermissionGranted] = useState(false)

  const unreadCount = notifications.filter(n => !n.read).length

  // Check notification permission on load
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermissionGranted(Notification.permission === 'granted')
    }
  }, [])

  // Load user notifications
  useEffect(() => {
    if (!user) {
      setNotifications([])
      return
    }

    const loadNotifications = async () => {
      try {
        const userNotifications = await notificationService.getUserNotifications(user.id)
        setNotifications(userNotifications)
      } catch (error) {
        console.error('Error loading notifications:', error)
      }
    }

    loadNotifications()
  }, [user])

  // Request notification permission
  const requestPermission = async (): Promise<boolean> => {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications')
      return false
    }

    if (Notification.permission === 'granted') {
      setPermissionGranted(true)
      return true
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission()
      const granted = permission === 'granted'
      setPermissionGranted(granted)

      if (granted && user) {
        // Get FCM token and save it to user profile
        try {
          const messaging = getMessaging(app)
          const token = await getToken(messaging, {
            vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY
          })
          console.log('FCM token:', token)
          // You would save this token to the user's profile for push notifications
        } catch (error) {
          console.error('Error getting FCM token:', error)
        }
      }

      return granted
    }

    return false
  }

  // Set up FCM foreground message listener
  useEffect(() => {
    if (!permissionGranted || typeof window === 'undefined') return

    try {
      const messaging = getMessaging(app)
      
      const unsubscribe = onMessage(messaging, (payload) => {
        console.log('Received foreground message:', payload)
        
        // Show browser notification
        if (payload.notification) {
          new Notification(payload.notification.title || 'New Notification', {
            body: payload.notification.body,
            icon: '/icon-192x192.png',
            badge: '/badge-72x72.png'
          })
        }

        // Add to notifications list if user is logged in
        if (user && payload.data) {
          const newNotification: Notification = {
            id: Date.now().toString(),
            userId: user.id,
            title: payload.notification?.title || 'New Notification',
            message: payload.notification?.body || '',
            type: (payload.data.type as any) || 'system',
            entityId: payload.data.entityId,
            read: false,
            createdAt: new Date().toISOString()
          }
          
          setNotifications(prev => [newNotification, ...prev])
        }
      })

      return unsubscribe
    } catch (error) {
      console.error('Error setting up FCM listener:', error)
    }
  }, [permissionGranted, user])

  // Mark notification as read
  const markAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id)
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      )
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  }

  // Mark all notifications as read
  const markAllAsRead = async () => {
    if (!user) return

    try {
      await notificationService.markAllAsRead(user.id)
      setNotifications(prev => 
        prev.map(n => ({ ...n, read: true }))
      )
    } catch (error) {
      console.error('Error marking all notifications as read:', error)
    }
  }

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    requestPermission,
    permissionGranted
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}
