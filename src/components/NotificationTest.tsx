'use client'
import { useState } from 'react'
import { useAuth } from '@/lib/auth'

export default function NotificationTest() {
  const { user } = useAuth()
  const [message, setMessage] = useState('')

  // Don't show test panel if VAPID key is not configured
  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY
  if (!vapidKey || vapidKey === 'your-vapid-key-here') {
    return null
  }

  const sendTestNotification = async () => {
    if (!user) {
      setMessage('Please log in to test notifications')
      return
    }

    try {
      // Test browser notification
      if ('Notification' in window && Notification.permission === 'granted') {
        const notification = new Notification('PubCam Test Notification', {
          body: 'This is a test notification from PubCam!',
          icon: '/icons/icon-192x192.png',
          badge: '/icons/icon-72x72.png',
          tag: 'test-notification',
          requireInteraction: false,
          data: {
            url: '/explore',
            type: 'test'
          }
        })

        notification.onclick = () => {
          notification.close()
          window.focus()
        }

        // Auto close after 5 seconds
        setTimeout(() => {
          notification.close()
        }, 5000)

        setMessage('Test notification sent!')
      } else {
        setMessage('Notifications not supported or not permitted')
      }
    } catch (error) {
      console.error('Error sending test notification:', error)
      setMessage('Error sending notification: ' + (error as Error).message)
    }
  }

  const checkPWAStatus = () => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || 
                         (window.navigator as any).standalone === true

    const supportsServiceWorker = 'serviceWorker' in navigator
    const supportsNotifications = 'Notification' in window
    const notificationPermission = Notification.permission

    setMessage(`
PWA Status:
• Installed: ${isStandalone ? 'Yes' : 'No'}
• Service Worker: ${supportsServiceWorker ? 'Supported' : 'Not supported'}
• Notifications: ${supportsNotifications ? 'Supported' : 'Not supported'}
• Permission: ${notificationPermission}
    `)
  }

  return (
    <div className="fixed bottom-20 right-4 bg-gray-800 p-4 rounded-lg shadow-lg max-w-sm">
      <h3 className="text-white font-semibold mb-2">PWA Test Panel</h3>
      <div className="space-y-2">
        <button
          onClick={sendTestNotification}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm py-2 px-3 rounded transition-colors"
        >
          Send Test Notification
        </button>
        <button
          onClick={checkPWAStatus}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm py-2 px-3 rounded transition-colors"
        >
          Check PWA Status
        </button>
      </div>
      {message && (
        <div className="mt-2 p-2 bg-gray-700 rounded text-xs text-gray-300 whitespace-pre-line">
          {message}
        </div>
      )}
    </div>
  )
}
