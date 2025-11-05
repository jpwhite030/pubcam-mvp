'use client'

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { useAuth } from '@/lib/auth'
import { db, isFirebaseReady } from '@/lib/firebase'

export interface OnboardingStep {
  id: string
  title: string
  content: string
  element: string // CSS selector
  placement: 'top' | 'bottom' | 'left' | 'right'
  page: string // Which page this step appears on
  action?: 'click' | 'scroll' | 'none'
}

interface OnboardingContextType {
  isOnboardingActive: boolean
  currentStep: number
  totalSteps: number
  currentStepData: OnboardingStep | null
  startOnboarding: () => void
  nextStep: () => void
  prevStep: () => void
  skipOnboarding: () => void
  completeOnboarding: () => void
  isFirstTimeUser: boolean
  setCurrentPage: (page: string) => void
  currentPage: string
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined)

// Define all onboarding steps
export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    title: '👋 Welcome to PubCam!',
    content: "Let's give you a quick tour of how to discover the hottest venues and events.",
    element: 'body',
    placement: 'bottom',
    page: 'home',
    action: 'none'
  },
  {
    id: 'video-section',
    title: '📹 Live Venue Feed',
    content: "See what's going off tonight. Live footage from trending venues around Wollongong.",
    element: '[data-onboarding="video-section"]',
    placement: 'bottom',
    page: 'home',
    action: 'none'
  },
  {
    id: 'events-carousel',
    title: '🎉 Events & Deals',
    content: "Swipe through exclusive deals and what's on tonight at your favorite venues.",
    element: '[data-onboarding="events-carousel"]',
    placement: 'top',
    page: 'home',
    action: 'none'
  },
  {
    id: 'explore-tab',
    title: '🧭 Explore Venues',
    content: "Use Explore to find clubs near you and check their lines, vibes and live cams.",
    element: '[data-onboarding="explore-tab"]',
    placement: 'top',
    page: 'home',
    action: 'none'
  },
  {
    id: 'venue-map',
    title: '🗺️ Venue Map',
    content: "See all venues on the map with their exact locations. Tap any marker to view details.",
    element: '[data-onboarding="venue-map"]',
    placement: 'top',
    page: 'explore',
    action: 'none'
  },
  {
    id: 'venue-camera-toggle',
    title: '📸 Multiple Camera Views',
    content: "Switch between live cams for the line, bar, and dance floor to get the full vibe.",
    element: '[data-onboarding="camera-toggle"]',
    placement: 'bottom',
    page: 'venue',
    action: 'none'
  },
  {
    id: 'favorites-heart',
    title: '❤️ Save Favorites',
    content: "Tap the heart to save a venue to your favorites — for quick access later.",
    element: '[data-onboarding="favorites-heart"]',
    placement: 'left',
    page: 'venue',
    action: 'none'
  },
  {
    id: 'book-now',
    title: '📅 Book Tables',
    content: "Found the perfect spot? Book a table directly through the app.",
    element: '[data-onboarding="book-now-button"]',
    placement: 'top',
    page: 'venue',
    action: 'none'
  },
  {
    id: 'push-notifications',
    title: '🔔 Stay Updated',
    content: "Enable alerts to get notified when your favorite venue goes live or has special events.",
    element: 'body',
    placement: 'bottom',
    page: 'any',
    action: 'none'
  }
]

interface OnboardingProviderProps {
  children: ReactNode
}

export function OnboardingProvider({ children }: OnboardingProviderProps) {
  const { user } = useAuth()
  const [isOnboardingActive, setIsOnboardingActive] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [isFirstTimeUser, setIsFirstTimeUser] = useState(false)
  const [currentPage, setCurrentPage] = useState('home')

  // Get steps for current page
  const getStepsForPage = (page: string) => {
    return ONBOARDING_STEPS.filter(step => step.page === page || step.page === 'any')
  }

  const getCurrentStepData = (): OnboardingStep | null => {
    const stepsForPage = getStepsForPage(currentPage)
    return stepsForPage[currentStep] || null
  }

  // Check if user has completed onboarding
  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        let hasCompletedOnboarding = false

        if (user && isFirebaseReady && db) {
          // Check Firestore for logged-in users
          const userDoc = await getDoc(doc(db, 'users', user.id))
          hasCompletedOnboarding = userDoc.exists() && userDoc.data()?.onboardingComplete === true
        } else {
          // Check localStorage for anonymous users
          hasCompletedOnboarding = localStorage.getItem('onboardingComplete') === 'true'
        }

        const firstTime = !hasCompletedOnboarding
        setIsFirstTimeUser(firstTime)

        // Start onboarding for first-time users
        if (firstTime) {
          setIsOnboardingActive(true)
          setCurrentStep(0)
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error)
        // Default to showing onboarding for safety
        setIsFirstTimeUser(true)
        setIsOnboardingActive(true)
      }
    }

    checkOnboardingStatus()
  }, [user])

  const saveOnboardingComplete = async () => {
    try {
      if (user && isFirebaseReady && db) {
        // Save to Firestore for logged-in users
        await setDoc(
          doc(db, 'users', user.id),
          {
            onboardingComplete: true,
            onboardingCompletedAt: new Date().toISOString(),
            userId: user.id,
            email: user.email || '',
            name: user.name || ''
          },
          { merge: true }
        )
      } else {
        // Save to localStorage for anonymous users
        localStorage.setItem('onboardingComplete', 'true')
        localStorage.setItem('onboardingCompletedAt', new Date().toISOString())
      }
    } catch (error) {
      console.error('Error saving onboarding completion:', error)
      // Fallback to localStorage
      localStorage.setItem('onboardingComplete', 'true')
    }
  }

  const startOnboarding = () => {
    setIsOnboardingActive(true)
    setCurrentStep(0)
    setCurrentPage('home') // Always start from home page
  }

  const nextStep = () => {
    const stepsForPage = getStepsForPage(currentPage)
    
    if (currentStep < stepsForPage.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      // Check if there are more steps on other pages
      const allRemainingSteps = ONBOARDING_STEPS.slice(
        ONBOARDING_STEPS.findIndex(step => step.id === stepsForPage[currentStep]?.id) + 1
      )
      
      if (allRemainingSteps.length > 0) {
        // Move to next page with steps
        const nextStepData = allRemainingSteps[0]
        setCurrentPage(nextStepData.page)
        setCurrentStep(0) // Reset to first step of new page
      } else {
        completeOnboarding()
      }
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    } else {
      // Go to previous page if available
      const currentStepIndex = ONBOARDING_STEPS.findIndex(
        step => step.id === getCurrentStepData()?.id
      )
      
      if (currentStepIndex > 0) {
        const prevStepData = ONBOARDING_STEPS[currentStepIndex - 1]
        setCurrentPage(prevStepData.page)
        const stepsForPrevPage = getStepsForPage(prevStepData.page)
        setCurrentStep(stepsForPrevPage.length - 1)
      }
    }
  }

  const skipOnboarding = () => {
    setIsOnboardingActive(false)
    saveOnboardingComplete()
    setIsFirstTimeUser(false)
  }

  const completeOnboarding = () => {
    setIsOnboardingActive(false)
    setCurrentStep(0)
    saveOnboardingComplete()
    setIsFirstTimeUser(false)
  }

  const value: OnboardingContextType = {
    isOnboardingActive,
    currentStep,
    totalSteps: ONBOARDING_STEPS.length,
    currentStepData: getCurrentStepData(),
    startOnboarding,
    nextStep,
    prevStep,
    skipOnboarding,
    completeOnboarding,
    isFirstTimeUser,
    setCurrentPage,
    currentPage
  }

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  )
}

export function useOnboarding() {
  const context = useContext(OnboardingContext)
  if (context === undefined) {
    throw new Error('useOnboarding must be used within an OnboardingProvider')
  }
  return context
}
