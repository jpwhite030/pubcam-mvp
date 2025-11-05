// Firebase configuration
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, OAuthProvider, RecaptchaVerifier } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getMessaging, isSupported } from 'firebase/messaging'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: "pubcam-a9f71.firebaseapp.com",
  projectId: "pubcam-a9f71",
  storageBucket: "pubcam-a9f71.appspot.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
}

// Check if Firebase credentials are properly configured
const isFirebaseConfigured = process.env.NEXT_PUBLIC_FIREBASE_API_KEY && 
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== 'demo-mode-disabled' &&
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== 'your-actual-api-key-here'

console.log('[FIREBASE] Configuration status:', isFirebaseConfigured ? 'CONFIGURED' : 'DEMO MODE')

// Initialize Firebase only if properly configured
let app: any = null
if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig)
    console.log('[FIREBASE] Successfully initialized')
  } catch (error) {
    console.error('[FIREBASE] Initialization failed:', error)
  }
} else {
  console.warn('[FIREBASE] Using demo mode - add real credentials to .env.local')
}

// Initialize Firebase services - commented out for now
// Initialize Firebase services only if app is initialized
const firebaseAuth = app ? getAuth(app) : null
const firebaseDb = app ? getFirestore(app) : null
export const isFirebaseReady = !!app

// Export safe Firebase instances that throw descriptive errors when used in demo mode
export const auth = firebaseAuth
export const db = firebaseDb

// Helper functions to ensure Firebase is ready
export function getFirebaseAuth() {
  if (!firebaseAuth) {
    throw new Error('Firebase Auth is not initialized. Please check your Firebase configuration.')
  }
  return firebaseAuth
}

export function getFirebaseDb() {
  if (!firebaseDb) {
    throw new Error('Firebase Firestore is not initialized. Please check your Firebase configuration.')
  }
  return firebaseDb
}

// Initialize auth providers
export const googleProvider = new GoogleAuthProvider()
export const appleProvider = new OAuthProvider('apple.com')

// Configure providers
googleProvider.addScope('email')
googleProvider.addScope('profile')

appleProvider.addScope('email')
appleProvider.addScope('name')

// Initialize Firebase Messaging (for notifications) - only on client side
let messaging: any = null
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      messaging = getMessaging(app)
    }
  })
}

export { messaging }
export default app
