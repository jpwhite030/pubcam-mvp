'use client'
import { useState, useEffect } from 'react'
import { getMessaging, getToken, onMessage } from 'firebase/messaging'
import { useAuth } from '@/lib/auth'

export default function FCMTokenViewer() {
  const { user } = useAuth()
  const [fcmToken, setFcmToken] = useState<string>('')
  const [copySuccess, setCopySuccess] = useState(false)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    const getFCMToken = async () => {
      try {
        // Check if VAPID key is properly set
        const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY
        if (!vapidKey || vapidKey === 'your-vapid-key-here') {
          setError('VAPID key not configured. Please get it from Firebase Console.')
          return
        }

        if (!('serviceWorker' in navigator) || !('Notification' in window)) {
          setError('Push notifications not supported in this browser')
          return
        }

        // Check if permission is granted
        if (Notification.permission !== 'granted') {
          setError('Notification permission not granted')
          return
        }

        // Register service worker first
        const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js')
        console.log('[FCM] Service worker registered:', registration)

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

        // Get messaging instance
        const messaging = getMessaging()

        // Get FCM token
        const currentToken = await getToken(messaging, {
          vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
          serviceWorkerRegistration: registration
        })

        if (currentToken) {
          setFcmToken(currentToken)
          console.log('[FCM] Token:', currentToken)
        } else {
          setError('No FCM token available. Check console for errors.')
        }

      } catch (error) {
        console.error('[FCM] Error getting token:', error)
        setError(`Error: ${(error as Error).message}`)
      }
    }

    if (user) {
      getFCMToken()
    }
  }, [user])

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(fcmToken)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
    } catch (err) {
      console.error('Failed to copy token:', err)
    }
  }

  const requestPermission = async () => {
    try {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        window.location.reload() // Reload to get token
      } else {
        setError('Notification permission denied')
      }
    } catch (error) {
      setError(`Permission error: ${(error as Error).message}`)
    }
  }

  if (!user) {
    return (
      <div className="fixed top-4 right-4 bg-gray-800 p-4 rounded-lg shadow-lg max-w-sm">
        <p className="text-yellow-400 text-sm">Please log in to test FCM</p>
      </div>
    )
  }

  return (
    <div className="fixed top-4 right-4 bg-gray-800 p-4 rounded-lg shadow-lg max-w-sm z-50">
      <h3 className="text-white font-semibold mb-2">FCM Token Viewer</h3>
      
      {error && (
        <div className="mb-3 p-2 bg-red-900 text-red-200 rounded text-xs">
          {error}
          {error.includes('VAPID key') && (
            <div className="mt-2 p-2 bg-yellow-900 text-yellow-200 rounded text-xs">
              <strong>How to get VAPID key:</strong>
              <br />1. Go to Firebase Console
              <br />2. Project Settings → Cloud Messaging
              <br />3. Generate key pair under Web Push certificates
              <br />4. Copy the key to .env.local
            </div>
          )}
          {Notification.permission !== 'granted' && (
            <button
              onClick={requestPermission}
              className="block mt-2 bg-red-600 hover:bg-red-700 text-white text-xs py-1 px-2 rounded"
            >
              Request Permission
            </button>
          )}
        </div>
      )}

      {fcmToken && (
        <div className="space-y-2">
          <div className="bg-gray-700 p-2 rounded text-xs">
            <div className="text-gray-300 mb-1">FCM Token:</div>
            <div className="text-white break-all font-mono text-xs">
              {fcmToken.substring(0, 50)}...
            </div>
          </div>
          
          <button
            onClick={copyToClipboard}
            className={`w-full text-xs py-2 px-3 rounded transition-colors ${
              copySuccess 
                ? 'bg-green-600 text-white' 
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {copySuccess ? '✓ Copied!' : 'Copy Full Token'}
          </button>
          
          <div className="text-xs text-gray-400">
            Use this token to test notifications from Firebase Console
          </div>
        </div>
      )}
      
      <div className="mt-3 space-y-2">
        <div className="text-xs text-gray-500">
          VAPID Key: {process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY && process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY !== 'your-vapid-key-here' ? '✓ Set' : '✗ Missing'}
        </div>
        
        {(!process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY === 'your-vapid-key-here') && (
          <a
            href="https://console.firebase.google.com/project/pubcam-a9f71/settings/cloudmessaging"
            target="_blank"
            rel="noopener noreferrer"
            className="block bg-orange-600 hover:bg-orange-700 text-white text-xs py-2 px-3 rounded text-center transition-colors"
          >
            🔗 Open Firebase Console
          </a>
        )}
      </div>
    </div>
  )
}
