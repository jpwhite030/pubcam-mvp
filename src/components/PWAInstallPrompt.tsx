'use client'
import { useState, useEffect } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches || 
        (window.navigator as any).standalone === true) {
      setIsInstalled(true)
      return
    }

    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      console.log('[PWA] beforeinstallprompt event fired')
      
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault()
      
      // Save the event for later use
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      
      // Show our custom install prompt after a delay
      setTimeout(() => {
        setShowPrompt(true)
      }, 10000) // Show after 10 seconds
    }

    // Listen for app installed event
    const handleAppInstalled = () => {
      console.log('[PWA] App was installed')
      setIsInstalled(true)
      setShowPrompt(false)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return

    try {
      // Show the install prompt
      await deferredPrompt.prompt()
      
      // Wait for the user to respond to the prompt
      const { outcome } = await deferredPrompt.userChoice
      
      console.log('[PWA] User choice:', outcome)
      
      if (outcome === 'accepted') {
        console.log('[PWA] User accepted the install prompt')
      } else {
        console.log('[PWA] User dismissed the install prompt')
      }
      
      // Clear the prompt
      setDeferredPrompt(null)
      setShowPrompt(false)
      
    } catch (error) {
      console.error('[PWA] Error showing install prompt:', error)
    }
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    
    // Don't show again for this session
    sessionStorage.setItem('pwa-prompt-dismissed', 'true')
  }

  // Don't show if already installed, no prompt available, already dismissed, or iOS
  if (isInstalled || 
      !deferredPrompt || 
      !showPrompt || 
      sessionStorage.getItem('pwa-prompt-dismissed') ||
      /iPad|iPhone|iPod/.test(navigator.userAgent)) {
    return null
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-40 animate-slide-up">
      <div className="bg-gray-900 border border-gray-700 rounded-lg shadow-2xl p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-lg">📱</span>
              </div>
            </div>
            <div>
              <h3 className="text-white font-semibold text-sm">
                Install PubCam
              </h3>
              <p className="text-gray-400 text-xs">
                Add to home screen for quick access
              </p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="text-gray-400 hover:text-white p-1"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={handleInstallClick}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium py-2 px-3 rounded-lg transition-colors"
          >
            Install
          </button>
          <button
            onClick={handleDismiss}
            className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-sm font-medium py-2 px-3 rounded-lg transition-colors"
          >
            Not now
          </button>
        </div>
        
        <div className="mt-2 text-xs text-gray-500">
          • Faster loading • Offline access • Push notifications
        </div>
      </div>
    </div>
  )
}

// iOS Install Instructions Component
export function IOSInstallPrompt() {
  const [showIOSPrompt, setShowIOSPrompt] = useState(false)

  useEffect(() => {
    // Check if it's iOS and not already installed
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    const isInstalled = window.matchMedia('(display-mode: standalone)').matches || 
                       (window.navigator as any).standalone === true

    if (isIOS && !isInstalled) {
      // Show iOS prompt after a delay
      setTimeout(() => {
        setShowIOSPrompt(true)
      }, 15000) // Show after 15 seconds
    }
  }, [])

  if (!showIOSPrompt) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 animate-slide-up">
      <div className="bg-gray-900 border border-gray-700 rounded-lg shadow-2xl p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-lg">🍎</span>
              </div>
            </div>
            <div>
              <h3 className="text-white font-semibold text-sm">
                Add PubCam to Home Screen
              </h3>
              <p className="text-gray-400 text-xs">
                For the best experience on iOS
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowIOSPrompt(false)}
            className="text-gray-400 hover:text-white p-1"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
        
        <div className="space-y-2 text-xs text-gray-300">
          <div className="flex items-center space-x-2">
            <span>1.</span>
            <span>Tap the Share button</span>
            <div className="w-4 h-4 bg-blue-500 rounded flex items-center justify-center text-white text-xs">
              ↗
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span>2.</span>
            <span>Select "Add to Home Screen"</span>
            <div className="w-4 h-4 bg-gray-500 rounded flex items-center justify-center text-white text-xs">
              +
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span>3.</span>
            <span>Tap "Add" to confirm</span>
          </div>
        </div>
        
        <button
          onClick={() => setShowIOSPrompt(false)}
          className="w-full mt-3 bg-gray-700 hover:bg-gray-600 text-white text-sm font-medium py-2 px-3 rounded-lg transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  )
}
