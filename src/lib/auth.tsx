'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile,
  signInWithPopup,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { auth, db, googleProvider, appleProvider } from './firebase'

interface User {
  id: string
  email: string
  name: string
  createdAt?: string
  favorites?: string[]
  notifications?: boolean
}

interface AuthContextType {
  user: User | null
  firebaseUser: FirebaseUser | null
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, name: string) => Promise<void>
  signInWithGoogle: () => Promise<void>
  signInWithApple: () => Promise<void>
  signInWithPhone: (phoneNumber: string, recaptcha: RecaptchaVerifier) => Promise<ConfirmationResult>
  logout: () => Promise<void>
  updateUserFavorites: (favorites: string[]) => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null)
  const [loading, setLoading] = useState(true)

  // Real Firebase login function
    const login = async (email: string, password: string) => {
    if (!auth) {
      throw new Error('Authentication not available - Firebase not configured')
    }
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  // Real Firebase signup function
  const signup = async (email: string, password: string, name: string) => {
    if (!auth || !db) {
      throw new Error('Authentication not available - Firebase not configured')
    }
    setLoading(true)
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const firebaseUser = userCredential.user
      
      // Update the user's display name
      await updateProfile(firebaseUser, { displayName: name })
      
      // Create user document in Firestore
      const userData = {
        name,
        email,
        createdAt: new Date().toISOString(),
        favorites: [],
        notifications: true
      }
      
      await setDoc(doc(db, 'users', firebaseUser.uid), userData)
      
      setUser({
        id: firebaseUser.uid,
        ...userData
      })
    } catch (error: any) {
      console.error('Signup error:', error)
      throw new Error(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Google sign-in
  const signInWithGoogle = async () => {
    if (!auth || !db) {
      throw new Error('Authentication not available - Firebase not configured')
    }
    setLoading(true)
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const firebaseUser = result.user
      
      // Check if user already exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid))
      
      if (!userDoc.exists()) {
        // Create new user document
        const userData = {
          name: firebaseUser.displayName || 'Google User',
          email: firebaseUser.email || '',
          createdAt: new Date().toISOString(),
          favorites: [],
          notifications: true
        }
        await setDoc(doc(db, 'users', firebaseUser.uid), userData)
      }
    } catch (error: any) {
      console.error('Google sign-in error:', error)
      throw new Error(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Apple sign-in
  const signInWithApple = async () => {
    if (!auth || !db) {
      throw new Error('Authentication not available - Firebase not configured')
    }
    setLoading(true)
    try {
      const result = await signInWithPopup(auth, appleProvider)
      const firebaseUser = result.user
      
      // Check if user already exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid))
      
      if (!userDoc.exists()) {
        // Create new user document
        const userData = {
          name: firebaseUser.displayName || 'Apple User',
          email: firebaseUser.email || '',
          createdAt: new Date().toISOString(),
          favorites: [],
          notifications: true
        }
        await setDoc(doc(db, 'users', firebaseUser.uid), userData)
      }
    } catch (error: any) {
      console.error('Apple sign-in error:', error)
      throw new Error(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Phone sign-in
  const signInWithPhone = async (phoneNumber: string, recaptcha: RecaptchaVerifier) => {
    if (!auth) {
      throw new Error('Authentication not available - Firebase not configured')
    }
    setLoading(true)
    try {
      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, recaptcha)
      return confirmationResult
    } catch (error: any) {
      console.error('Phone sign-in error:', error)
      setLoading(false)
      throw new Error(error.message)
    }
  }

  // Real Firebase logout function
  const logout = async () => {
    if (!auth) {
      // If no auth, just clear local state
      setUser(null)
      setFirebaseUser(null)
      return
    }
    try {
      await signOut(auth)
      setUser(null)
      setFirebaseUser(null)
    } catch (error: any) {
      console.error('Logout error:', error)
      throw new Error(error.message)
    }
  }

  // Update user favorites in real-time
  const updateUserFavorites = (favorites: string[]) => {
    if (user) {
      setUser({
        ...user,
        favorites
      })
    }
  }

  useEffect(() => {
    // Don't set up auth listener if auth is not available
    if (!auth) {
      console.log('[AUTH] Firebase auth not available, skipping auth state listener')
      setLoading(false)
      return
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setFirebaseUser(firebaseUser)
      
      if (firebaseUser && db) {
        // Get user data from Firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid))
          if (userDoc.exists()) {
            const userData = userDoc.data()
            setUser({
              id: firebaseUser.uid,
              email: firebaseUser.email || '',
              name: userData.name || firebaseUser.displayName || '',
              createdAt: userData.createdAt,
              favorites: userData.favorites || [],
              notifications: userData.notifications ?? true
            })
          } else {
            // Create user document if it doesn't exist
            const userData = {
              name: firebaseUser.displayName || '',
              email: firebaseUser.email || '',
              createdAt: new Date().toISOString(),
              favorites: [],
              notifications: true
            }
            await setDoc(doc(db, 'users', firebaseUser.uid), userData)
            setUser({
              id: firebaseUser.uid,
              ...userData
            })
          }
        } catch (error) {
          console.error('Error fetching user data:', error)
        }
      } else {
        setUser(null)
      }
      
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={{ user, firebaseUser, login, signup, signInWithGoogle, signInWithApple, signInWithPhone, logout, updateUserFavorites, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
