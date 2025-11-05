'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { getFirebaseAuth, getFirebaseDb } from './firebase'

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
  logout: () => Promise<void>
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null)
  const [loading, setLoading] = useState(true)

  // Real Firebase login function
  const login = async (email: string, password: string) => {
    setLoading(true)
    try {
      const userCredential = await signInWithEmailAndPassword(getFirebaseAuth(), email, password)
      const firebaseUser = userCredential.user

      // Get user data from Firestore
      const userDoc = await getDoc(doc(getFirebaseDb(), 'users', firebaseUser.uid))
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
      }
    } catch (error: any) {
      console.error('Login error:', error)
      throw new Error(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Real Firebase signup function
  const signup = async (email: string, password: string, name: string) => {
    setLoading(true)
    try {
      const userCredential = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password)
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
      
      await setDoc(doc(getFirebaseDb(), 'users', firebaseUser.uid), userData)
      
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

  // Real Firebase logout function
  const logout = async () => {
    try {
      await signOut(getFirebaseAuth())
      setUser(null)
      setFirebaseUser(null)
    } catch (error: any) {
      console.error('Logout error:', error)
      throw new Error(error.message)
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(getFirebaseAuth(), async (firebaseUser) => {
      setFirebaseUser(firebaseUser)
      
      if (firebaseUser) {
        // Get user data from Firestore
        try {
          const userDoc = await getDoc(doc(getFirebaseDb(), 'users', firebaseUser.uid))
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
            await setDoc(doc(getFirebaseDb(), 'users', firebaseUser.uid), userData)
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
    <AuthContext.Provider value={{ user, firebaseUser, login, signup, logout, loading }}>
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
