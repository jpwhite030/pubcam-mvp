'use client'

import { createContext, useContext, useEffect, useState } from 'react'

// Temporarily disable Firebase imports to prevent errors
// import { 
//   User,
//   signInWithEmailAndPassword,
//   createUserWithEmailAndPassword,
//   signOut,
//   onAuthStateChanged
// } from 'firebase/auth'
// import { auth } from '@/lib/firebase'

// Temporary User type
type User = {
  uid: string
  email: string | null
}

interface AuthContextType {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false) // Set to false to skip loading

  useEffect(() => {
    // Temporarily disable Firebase auth to prevent errors
    setLoading(false)
  }, [])

  const signIn = async (email: string, password: string) => {
    // Temporarily disabled
    console.log('Sign in disabled for now')
  }

  const signUp = async (email: string, password: string) => {
    // Temporarily disabled
    console.log('Sign up disabled for now')
  }

  const logout = async () => {
    // Temporarily disabled
    console.log('Logout disabled for now')
  }

  const value = {
    user,
    loading,
    signIn,
    signUp,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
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
