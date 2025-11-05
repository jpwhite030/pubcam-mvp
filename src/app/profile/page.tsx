'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  UserCircleIcon, 
  EnvelopeIcon, 
  CalendarIcon,
  PencilIcon,
  ArrowLeftIcon,
  HeartIcon,
  MapPinIcon,
  StarIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline'
import { useOnboarding } from '@/contexts/OnboardingContext'

interface Venue {
  id: string
  name: string
  description: string
  address: string
  img: string
  type: string
  rating: number
  tags: string[]
  priceRange: string
  features: string[]
}

export default function ProfilePage() {
  const { user, loading, firebaseUser, logout } = useAuth()
  const { startOnboarding } = useOnboarding()
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState('')
  const [favoriteVenues, setFavoriteVenues] = useState<Venue[]>([])
  const [loadingFavorites, setLoadingFavorites] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      setEditName(user.name)
    }
  }, [user])

  // Fetch favorite venues
  useEffect(() => {
    const fetchFavoriteVenues = async () => {
      if (!user?.favorites || user.favorites.length === 0) {
        setLoadingFavorites(false)
        return
      }

      try {
        const response = await fetch('/api/venues')
        if (response.ok) {
          const allVenues = await response.json()
          const userFavorites = allVenues.filter((venue: Venue) => 
            user.favorites?.includes(venue.id)
          )
          setFavoriteVenues(userFavorites.slice(0, 3)) // Show only first 3 for profile
        }
      } catch (error) {
        console.error('Error fetching favorite venues:', error)
      } finally {
        setLoadingFavorites(false)
      }
    }

    if (user) {
      fetchFavoriteVenues()
    }
  }, [user])

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link 
            href="/"
            className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="max-w-2xl mx-auto">
          {/* Profile Header */}
          <div className="bg-gray-900 rounded-lg p-6 mb-6 border border-gray-800">
            <div className="flex items-center space-x-4">
              <div className="w-20 h-20 bg-purple-600 rounded-full flex items-center justify-center">
                <UserCircleIcon className="h-12 w-12 text-white" />
              </div>
              <div className="flex-1">
                {isEditing ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white w-full"
                      placeholder="Your name"
                    />
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          // Here you would update the user profile
                          console.log('Update name to:', editName)
                          setIsEditing(false)
                        }}
                        className="bg-purple-600 text-white px-4 py-1 rounded text-sm hover:bg-purple-700"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setEditName(user.name)
                          setIsEditing(false)
                        }}
                        className="bg-gray-700 text-white px-4 py-1 rounded text-sm hover:bg-gray-600"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center space-x-2">
                      <h1 className="text-2xl font-bold">{user.name}</h1>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="text-gray-400 hover:text-white"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-gray-400">PubCam Member</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Account Details */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <h2 className="text-xl font-bold mb-4">Account Details</h2>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-400">Email</p>
                  <p className="text-white">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <CalendarIcon className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-400">Member Since</p>
                  <p className="text-white">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <UserCircleIcon className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-400">User ID</p>
                  <p className="text-white font-mono text-sm">{user.id}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Manage Account Section */}
                    {/* Manage Account Section */}
          <div className="mt-6 bg-gray-900 rounded-lg p-6 border border-gray-800">
            <h2 className="text-xl font-bold mb-4">Account Settings</h2>
            <div className="space-y-3">
              <button 
                onClick={() => {
                  // Navigate to password change
                  router.push('/account/password')
                }}
                className="w-full text-left p-3 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <div>
                    <p className="text-white font-medium">Change Password</p>
                    <p className="text-gray-400 text-sm">Update your account password</p>
                  </div>
                </div>
              </button>

              <button 
                onClick={() => {
                  // Navigate to email preferences
                  router.push('/account/email-preferences')
                }}
                className="w-full text-left p-3 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-white font-medium">Email Preferences</p>
                    <p className="text-gray-400 text-sm">Manage email notifications</p>
                  </div>
                </div>
              </button>

              <button 
                onClick={() => {
                  // Navigate to privacy settings
                  router.push('/account/privacy')
                }}
                className="w-full text-left p-3 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <UserCircleIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-white font-medium">Privacy Settings</p>
                    <p className="text-gray-400 text-sm">Control your privacy preferences</p>
                  </div>
                </div>
              </button>
              
              <button 
                onClick={() => startOnboarding()}
                className="w-full text-left p-3 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <AcademicCapIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-white font-medium">Replay Onboarding</p>
                    <p className="text-gray-400 text-sm">Restart the app walkthrough tutorial</p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* My Favorites Section */}
          <div className="mt-6 bg-gray-900 rounded-lg p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center space-x-2">
                <HeartIcon className="h-6 w-6 text-red-500" />
                <span>My Favorites</span>
              </h2>
              <Link
                href="/favorites"
                className="text-purple-400 hover:text-purple-300 text-sm font-medium"
              >
                View All ({user.favorites?.length || 0})
              </Link>
            </div>

            {loadingFavorites ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center space-x-3 p-3 rounded-lg animate-pulse">
                    <div className="w-16 h-16 bg-gray-800 rounded-lg"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-800 rounded mb-2"></div>
                      <div className="h-3 bg-gray-800 rounded w-3/4"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : favoriteVenues.length > 0 ? (
              <div className="space-y-3">
                {favoriteVenues.map((venue) => (
                  <Link
                    key={venue.id}
                    href={`/venue/${venue.id}`}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    <div className="relative w-16 h-16 bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                      {venue.img ? (
                        <img
                          src={`/api/image-proxy?url=${encodeURIComponent(venue.img)}`}
                          alt={venue.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            target.style.display = 'none'
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-500">
                          <MapPinIcon className="h-6 w-6" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium truncate">{venue.name}</h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <div className="flex items-center space-x-1">
                          <StarIcon className="h-3 w-3 text-yellow-500 fill-current" />
                          <span className="text-gray-400 text-sm">{venue.rating}</span>
                        </div>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-400 text-sm">{venue.type}</span>
                      </div>
                    </div>
                    <svg className="h-4 w-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <HeartIcon className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400 mb-4">No favorites yet</p>
                <Link
                  href="/venues"
                  className="inline-flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors text-sm"
                >
                  <span>Discover Venues</span>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            )}
          </div>

          {/* Sign Out Section */}
          <div className="mt-6 bg-gray-900 rounded-lg p-6 border border-gray-800">
            <h2 className="text-xl font-bold mb-4">Account Actions</h2>
            <button 
              onClick={async () => {
                try {
                  await logout()
                  router.push('/login')
                } catch (error) {
                  console.error('Logout error:', error)
                }
              }}
              className="w-full text-left p-3 rounded-lg hover:bg-red-900/20 transition-colors border border-red-800/30"
            >
              <div className="flex items-center space-x-3">
                <svg className="h-5 w-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <div>
                  <p className="text-red-400 font-medium">Sign Out</p>
                  <p className="text-gray-400 text-sm">Sign out of your account</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
