'use client'
import { useEffect, useState } from 'react'
import { getMessaging, getToken, onMessage } from 'firebase/messaging'
import { doc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore'
import { useAuth } from '@/lib/auth'
import { getFirebaseDb } from '@/lib/firebase'

interface PushNotificationManagerProps {
  children?: React.ReactNode
}

interface NotificationPayload {
  title: string
  body: string
  icon?: string
  data?: {
    url?: string
    type?: string
    venueId?: string
  }
}

export default function PushNotificationManager({ children }: PushNotificationManagerProps) {
  const { user } = useAuth()
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const [token, setToken] = useState<string | null>(null)
  const [showPermissionPrompt, setShowPermissionPrompt] = useState(false)
  const [isSupported, setIsSupported] = useState(false)

  useEffect(() => {
    // Check if VAPID key is configured first
    const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY
    if (!vapidKey || vapidKey === 'your-vapid-key-here') {
      console.log('[Push] VAPID key not configured, skipping push notification setup')
      return
    }

    // Check if push notifications are supported
    if (typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator) {
      setIsSupported(true)
      setPermission(Notification.permission)
      
      // Show prompt if not decided yet
      if (Notification.permission === 'default') {
        // Delay the prompt to avoid immediate interruption
        setTimeout(() => {
          setShowPermissionPrompt(true)
        }, 5000)
      }
    }
  }, [])

  useEffect(() => {
    if (!isSupported || !user || permission !== 'granted') return

    initializeMessaging()
  }, [isSupported, user, permission])

  const initializeMessaging = async () => {
    try {
      // Register service worker
      const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
        scope: '/'
      })
      console.log('[Push] Service worker registered:', registration)

      // Send Firebase config to service worker
      if (registration.active) {
        registration.active.postMessage({
          type: 'FIREBASE_CONFIG',
          config: {
            apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
            authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
            projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
            storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
            messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
            appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
          }
        })
      }

      // Initialize Firebase messaging
      const messaging = getMessaging()

      // Get FCM token
      const currentToken = await getToken(messaging, {
        vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
        serviceWorkerRegistration: registration
      })

      if (currentToken) {
        console.log('[Push] FCM token received:', currentToken)
        setToken(currentToken)
        
        // Save token to user profile
        if (user) {
          await saveTokenToDatabase(currentToken)
        }
      } else {
        console.log('[Push] No registration token available')
      }

      // Handle foreground messages
      onMessage(messaging, (payload) => {
        console.log('[Push] Foreground message received:', payload)
        
        const notification: NotificationPayload = {
          title: payload.notification?.title || 'PubCam Notification',
          body: payload.notification?.body || 'New update available',
          icon: payload.notification?.icon,
          data: payload.data as NotificationPayload['data']
        }
        
        showForegroundNotification(notification)
      })

    } catch (error) {
      console.error('[Push] Error initializing messaging:', error)
    }
  }

  const saveTokenToDatabase = async (fcmToken: string) => {
    if (!user) return

    try {
      const userRef = doc(getFirebaseDb(), 'users', user.id)
      await updateDoc(userRef, {
        fcmTokens: arrayUnion(fcmToken),
        lastTokenUpdate: new Date().toISOString(),
        notificationsEnabled: true
      })
      console.log('[Push] Token saved to database')
    } catch (error) {
      // If document doesn't exist, create it
      try {
        const userRef = doc(getFirebaseDb(), 'users', user.id)
        await setDoc(userRef, {
          id: user.id,
          email: user.email,
          name: user.name,
          fcmTokens: [fcmToken],
          lastTokenUpdate: new Date().toISOString(),
          notificationsEnabled: true,
          createdAt: new Date().toISOString()
        }, { merge: true })
        console.log('[Push] User document created with token')
      } catch (createError) {
        console.error('[Push] Error saving token:', createError)
      }
    }
  }

  const requestPermission = async () => {
    if (!isSupported) return

    try {
      const permission = await Notification.requestPermission()
      setPermission(permission)
      setShowPermissionPrompt(false)

      if (permission === 'granted') {
        console.log('[Push] Notification permission granted')
        await initializeMessaging()
      } else {
        console.log('[Push] Notification permission denied')
      }
    } catch (error) {
      console.error('[Push] Error requesting permission:', error)
    }
  }

  const showForegroundNotification = (payload: NotificationPayload) => {
    // Only show if app is in foreground and user granted permission
    if (permission !== 'granted') return

    const notification = new Notification(payload.title, {
      body: payload.body,
      icon: payload.icon || '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      tag: 'pubcam-foreground',
      requireInteraction: true,
      data: payload.data
    })

    notification.onclick = () => {
      notification.close()
      
      // Navigate to specific page if URL provided
      if (payload.data?.url) {
        window.location.href = payload.data.url
      }
    }

    // Auto close after 5 seconds
    setTimeout(() => {
      notification.close()
    }, 5000)
  }

  const dismissPrompt = () => {
    setShowPermissionPrompt(false)
  }

  // Don't render prompt if not supported or already decided
  if (!isSupported || permission !== 'default' || !showPermissionPrompt) {
    return children ? <>{children}</> : null
  }

  return (
    <>
      {children}
      
      {/* Permission Prompt Modal */}
      {showPermissionPrompt && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-lg max-w-md w-full p-6 border border-gray-700">
            <div className="text-center">
              <div className="text-4xl mb-4">🔔</div>
              <h3 className="text-xl font-bold text-white mb-2">
                Stay Updated with PubCam
              </h3>
              <p className="text-gray-300 mb-6">
                Get notified when venues go live, new events are added, or there are updates from your favorite places.
              </p>
              
              <div className="space-y-3">
                <button
                  onClick={requestPermission}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                >
                  Enable Notifications
                </button>
                <button
                  onClick={dismissPrompt}
                  className="w-full bg-gray-700 hover:bg-gray-600 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                >
                  Maybe Later
                </button>
              </div>
              
              <p className="text-xs text-gray-500 mt-4">
                You can change this setting anytime in your browser preferences
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
