'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { 
  useUser,
  useAuth,
  ClerkProvider,
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton
} from '@clerk/nextjs'
import { doc, getDoc, updateDoc, setDoc, arrayUnion, arrayRemove } from 'firebase/firestore'
import { db } from './firebase'

interface User {
  id: string
  email: string
  name: string
  username?: string
  imageUrl?: string
  createdAt?: string
  favorites?: string[]
  notifications?: boolean
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isSignedIn: boolean | null
  updateFavorites: (venueId: string, action: 'add' | 'remove') => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function ClerkAuthProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn, user, isLoaded } = useUser()
  const [userData, setUserData] = useState<User | null>(null)

  // Load user data from Firebase when signed in
  const loadUserData = async () => {
    console.log('loadUserData called:', { isSignedIn, user: !!user, db: !!db })
    
    if (isSignedIn && user && db) {
      try {
        console.log('Loading user data for:', user.id)
        const userDoc = await getDoc(doc(db, 'users', user.id))
        console.log('User doc exists:', userDoc.exists())
        
        if (userDoc.exists()) {
          const firebaseData = userDoc.data()
          console.log('Firebase user data:', firebaseData)
          const newUserData = {
            id: user.id,
            email: user.emailAddresses[0]?.emailAddress || '',
            name: user.firstName && user.lastName 
              ? `${user.firstName} ${user.lastName}` 
              : user.firstName || user.username || 'User',
            username: user.username || undefined,
            imageUrl: user.imageUrl || undefined,
            createdAt: user.createdAt?.toISOString(),
            favorites: firebaseData.favorites || [],
            notifications: firebaseData.notifications ?? true
          }
          console.log('Setting user data:', newUserData)
          setUserData(newUserData)
        } else {
          console.log('User doc does not exist, creating new one')
          // Create user document if it doesn't exist
          const newUser = {
            id: user.id,
            email: user.emailAddresses[0]?.emailAddress || '',
            name: user.firstName && user.lastName 
              ? `${user.firstName} ${user.lastName}` 
              : user.firstName || user.username || 'User',
            username: user.username || undefined,
            imageUrl: user.imageUrl || undefined,
            createdAt: user.createdAt?.toISOString(),
            favorites: [],
            notifications: true
          }
          console.log('Creating new user document:', newUser)
          setUserData(newUser)
          await setDoc(doc(db, 'users', user.id), newUser)
          console.log('User document created successfully')
        }
      } catch (error) {
        console.error('Error loading user data:', error)
        // Fallback to basic user data
        const fallbackData = {
          id: user.id,
          email: user.emailAddresses[0]?.emailAddress || '',
          name: user.firstName && user.lastName 
            ? `${user.firstName} ${user.lastName}` 
            : user.firstName || user.username || 'User',
          username: user.username || undefined,
          imageUrl: user.imageUrl || undefined,
          createdAt: user.createdAt?.toISOString(),
          favorites: [],
          notifications: true
        }
        console.log('Using fallback user data:', fallbackData)
        setUserData(fallbackData)
      }
    } else {
      console.log('No user signed in or Firebase not ready')
      setUserData(null)
    }
  }

  useEffect(() => {
    loadUserData()
  }, [isSignedIn, user])

  const updateFavorites = async (venueId: string, action: 'add' | 'remove') => {
    console.log('updateFavorites called with:', { venueId, action, user: !!user, db: !!db, userData: !!userData })
    
    if (!user || !db || !userData) {
      console.log('Missing required data for updateFavorites:', { user: !!user, db: !!db, userData: !!userData })
      return
    }

    try {
      const userRef = doc(db, 'users', user.id)
      console.log('User ref created:', userRef.path)
      
      if (action === 'add') {
        console.log('Adding venue to favorites in Firebase:', venueId)
        await updateDoc(userRef, {
          favorites: arrayUnion(venueId)
        })
        console.log('Firebase update successful, updating local state')
        setUserData(prev => {
          const newFavorites = [...(prev?.favorites || []), venueId]
          console.log('New favorites array:', newFavorites)
          return {
            ...prev!,
            favorites: newFavorites
          }
        })
      } else {
        console.log('Removing venue from favorites in Firebase:', venueId)
        await updateDoc(userRef, {
          favorites: arrayRemove(venueId)
        })
        console.log('Firebase update successful, updating local state')
        setUserData(prev => {
          const newFavorites = prev?.favorites?.filter(id => id !== venueId) || []
          console.log('New favorites array after removal:', newFavorites)
          return {
            ...prev!,
            favorites: newFavorites
          }
        })
      }
      console.log('updateFavorites completed successfully')
    } catch (error) {
      console.error('Error updating favorites:', error)
      throw error
    }
  }

  const refreshUser = async () => {
    await loadUserData()
  }

  return (
    <AuthContext.Provider value={{ 
      user: userData, 
      isLoading: !isLoaded, 
      isSignedIn: isSignedIn || null,
      updateFavorites,
      refreshUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useClerkAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useClerkAuth must be used within a ClerkAuthProvider')
  }
  return context
}

// Export Clerk components for easy use throughout the app
export {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
  useUser,
  useAuth
}
