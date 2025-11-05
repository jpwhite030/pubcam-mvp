// Firebase Cloud Messaging Service Worker
// This file must be in the public root directory

// Import Firebase scripts (using compat for service worker)
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js')

// Initialize Firebase with minimal config
// The full config will be provided by the main app
let messaging = null

// Listen for messages from the main thread to initialize Firebase
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'FIREBASE_CONFIG' && event.data.config) {
    try {
      firebase.initializeApp(event.data.config)
      messaging = firebase.messaging()
      console.log('Firebase initialized in service worker')
    } catch (error) {
      console.log('Firebase already initialized or error:', error)
    }
  }
})

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('[FCM-SW] Background message received:', payload)

  // Customize notification
  const notificationTitle = payload.notification?.title || 'PubCam Notification'
  const notificationOptions = {
    body: payload.notification?.body || 'New update available',
    icon: payload.notification?.icon || '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    tag: 'pubcam-firebase',
    data: {
      url: payload.data?.url || '/',
      venueId: payload.data?.venueId,
      type: payload.data?.type,
      ...payload.data
    },
    actions: [
      {
        action: 'open',
        title: 'Open',
        icon: '/icons/icon-72x72.png'
      },
      {
        action: 'dismiss',
        title: 'Dismiss'
      }
    ],
    requireInteraction: true,
    vibrate: [200, 100, 200],
    silent: false
  }

  return self.registration.showNotification(notificationTitle, notificationOptions)
})

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('[FCM-SW] Notification clicked:', event)

  event.notification.close()

  if (event.action === 'dismiss') {
    return
  }

  const data = event.notification.data || {}
  let urlToOpen = data.url || '/'

  // Route to specific pages based on notification type
  if (data.type === 'venue_live' && data.venueId) {
    urlToOpen = `/venue/${data.venueId}`
  } else if (data.type === 'new_event') {
    urlToOpen = '/events'
  } else if (data.type === 'venue_update') {
    urlToOpen = '/explore'
  }

  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then((clientList) => {
      // Check if app is already open
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.navigate(urlToOpen).then(() => client.focus())
        }
      }
      
      // Open new window
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen)
      }
    })
  )
})
