// Firebase Cloud Messaging Service Worker
// This file must be in the public root directory

// Import Firebase scripts (using compat for service worker)
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js')

// Firebase config will be set dynamically by the main app
let firebaseConfig = null

// Listen for messages from the main thread to set config
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'FIREBASE_CONFIG') {
    firebaseConfig = event.data.config
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig)
    }
  }
})

// Initialize messaging only if config is available
function initializeMessaging() {
  if (firebaseConfig && !firebase.apps.length) {
    firebase.initializeApp(firebaseConfig)
    const messaging = firebase.messaging()
    
    messaging.onBackgroundMessage((payload) => {
      console.log('[firebase-messaging-sw.js] Received background message:', payload)
      
      const notificationTitle = payload.notification?.title || 'PubCam Notification'
      const notificationOptions = {
        body: payload.notification?.body || 'You have a new notification',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        tag: 'pubcam-notification',
        requireInteraction: false,
        actions: [
          {
            action: 'view',
            title: 'View',
            icon: '/icons/view-icon.png'
          }
        ]
      }
      
      return self.registration.showNotification(notificationTitle, notificationOptions)
    })
  }
}

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('[firebase-messaging-sw.js] Notification click received.')
  
  event.notification.close()
  
  if (event.action === 'view') {
    event.waitUntil(
      clients.openWindow('/')
    )
  } else {
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
        if (clients.length > 0) {
          return clients[0].focus()
        }
        return clients.openWindow('/')
      })
    )
  }
})

// Handle push events
self.addEventListener('push', (event) => {
  if (!event.data) return
  
  const payload = event.data.json()
  const notificationTitle = payload.notification?.title || 'PubCam'
  const notificationOptions = {
    body: payload.notification?.body || 'New update available',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    tag: 'pubcam-push'
  }
  
  event.waitUntil(
    self.registration.showNotification(notificationTitle, notificationOptions)
  )
})

// Service worker activation
self.addEventListener('activate', (event) => {
  console.log('[firebase-messaging-sw.js] Service Worker activated')
})

// Service worker installation
self.addEventListener('install', (event) => {
  console.log('[firebase-messaging-sw.js] Service Worker installed')
  self.skipWaiting()
})
