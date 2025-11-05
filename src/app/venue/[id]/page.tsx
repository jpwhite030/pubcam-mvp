'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { HeartIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import LiveFeedsCarousel from '@/components/LiveFeedsCarousel'
import { useOnboarding } from '@/contexts/OnboardingContext'

interface Venue {
  id: string
  name: string
  description: string
  address: string
  contact: string
  email: string
  hours: string
  img: string
  bookTable: string
  type: string
  rating: number
  tags: string[]
  priceRange: string
  features: string[]
}

export default function VenueProfile() {
  const params = useParams()
  const { user, updateUserFavorites } = useAuth()
  const { setCurrentPage } = useOnboarding()
  const [venue, setVenue] = useState<Venue | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [favoritingId, setFavoritingId] = useState<string | null>(null)

  useEffect(() => {
    setCurrentPage('venue')
  }, [setCurrentPage])

  useEffect(() => {
    const fetchVenue = async () => {
      try {
        const response = await fetch('/api/venues')
        if (!response.ok) throw new Error('Failed to fetch venues')
        
        const venues = await response.json()
        const decodedId = decodeURIComponent(params.id as string)
        
        const foundVenue = venues.find((v: Venue) => 
          v.id === params.id || 
          v.id === decodedId ||
          v.name === decodedId ||
          v.name === params.id ||
          encodeURIComponent(v.name) === params.id ||
          v.name.toLowerCase() === decodedId.toLowerCase() ||
          v.name.replace(/\s+/g, '-') === decodedId ||
          v.name.replace(/\s+/g, '-').toLowerCase() === decodedId.toLowerCase() ||
          v.name.trim() === decodedId.trim() ||
          v.name.toLowerCase().trim() === decodedId.toLowerCase().trim()
        )
        
        if (!foundVenue) {
          throw new Error('Venue not found')
        }
        
        setVenue(foundVenue)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchVenue()
    }
  }, [params.id])

  const toggleFavorite = async (venueId: string) => {
    if (!user || !db) {
      // Could redirect to login or show a message
      return
    }
    
    setFavoritingId(venueId)
    try {
      const isFavorite = user.favorites?.includes(venueId)
      const currentFavorites = user.favorites || []
      let newFavorites: string[]
      
      if (isFavorite) {
        // Remove from favorites
        await updateDoc(doc(db, 'users', user.id), {
          favorites: arrayRemove(venueId)
        })
        newFavorites = currentFavorites.filter(id => id !== venueId)
      } else {
        // Add to favorites
        await updateDoc(doc(db, 'users', user.id), {
          favorites: arrayUnion(venueId)
        })
        newFavorites = [...currentFavorites, venueId]
      }
      
      // Update user context in real-time
      updateUserFavorites(newFavorites)
    } catch (error) {
      console.error('Error toggling favorite:', error)
    } finally {
      setFavoritingId(null)
    }
  }

  const isFavorite = (venueId: string) => {
    return user?.favorites?.includes(venueId) || false
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Venue Not Found</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <Link 
            href="/venues" 
            className="bg-white text-black px-6 py-3 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Browse All Venues
          </Link>
        </div>
      </div>
    )
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={`text-xl ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}>
        ★
      </span>
    ))
  }

  if (!venue) return null

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <div className="relative h-96 bg-gray-900">
        {venue.img && venue.img.trim() !== '' ? (
          <img 
            src={
              venue.img.startsWith('data:') 
                ? venue.img 
                : `/api/proxy-image?url=${encodeURIComponent(venue.img)}`
            }
            alt={venue.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">
            <div className="text-white text-9xl opacity-60">
              {venue.type === 'Hotel' ? '🏨' :
               venue.type === 'Bar' ? '🍺' :
               venue.type === 'Restaurant' ? '🍽️' :
               venue.type === 'Cafe' ? '☕' :
               venue.type === 'Service Station' ? '⛽' :
               venue.type === 'Club' ? '🎵' : '🏢'}
            </div>
          </div>
        )}
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-60">
          <div className="container mx-auto px-4 h-full flex flex-col justify-end pb-8">
            <div className="text-white">
              <Link href="/explore" className="text-white/80 hover:text-white mb-4 inline-block">
                ← Back to Explore
              </Link>
              <div className="flex items-start justify-between mb-2">
                <h1 className="text-4xl md:text-6xl font-bold">{venue.name}</h1>
                {/* Favorite Button */}
                {user && (
                  <button
                    onClick={() => toggleFavorite(venue.id)}
                    disabled={favoritingId === venue.id}
                    data-onboarding="favorites-heart"
                    className="ml-4 p-3 bg-black/30 hover:bg-black/50 rounded-full transition-colors disabled:opacity-50"
                    title={isFavorite(venue.id) ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    {favoritingId === venue.id ? (
                      <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : isFavorite(venue.id) ? (
                      <HeartSolidIcon className="h-6 w-6 text-red-500" />
                    ) : (
                      <HeartIcon className="h-6 w-6 text-white" />
                    )}
                  </button>
                )}
              </div>
              <div className="flex items-center space-x-4 mb-2">
                <div className="flex items-center">
                  {renderStars(venue.rating)}
                  <span className="ml-2 text-lg">({venue.rating}/5)</span>
                </div>
                <span className="text-lg">{venue.priceRange}</span>
                <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
                  {venue.type}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Live Feeds Carousel - Full Width */}
        <div data-onboarding="camera-toggle">
          <LiveFeedsCarousel venueName={venue.name} venueId={venue.id} />
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Tags */}
            {venue.tags.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-4 text-white">What to Expect</h2>
                <div className="flex flex-wrap gap-2">
                  {venue.tags.map((tag, index) => (
                    <span key={index} className="bg-gray-800 text-gray-200 px-3 py-1 rounded-full text-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            {venue.description && (
              <div>
                <h2 className="text-2xl font-bold mb-4 text-white">About</h2>
                <p className="text-gray-300 leading-relaxed">
                  {venue.description}
                </p>
              </div>
            )}

            {/* Features */}
            {venue.features.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-4 text-white">Features & Amenities</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {venue.features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <span className="text-green-400">✓</span>
                      <span className="text-gray-300">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Hours */}
            {venue.hours && (
              <div>
                <h2 className="text-2xl font-bold mb-4 text-white">Hours</h2>
                <p className="text-gray-300">{venue.hours}</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Contact Info */}
            <div className="bg-gray-900 rounded-lg shadow-lg p-6 border border-gray-800">
              <h3 className="text-xl font-bold mb-4 text-white">Contact Information</h3>
              
              {venue.address && (
                <div className="mb-4">
                  <div className="flex items-start space-x-3">
                    <span className="text-gray-400 mt-1">📍</span>
                    <div>
                      <p className="font-medium text-white">Address</p>
                      <p className="text-gray-300">{venue.address}</p>
                    </div>
                  </div>
                </div>
              )}

              {venue.contact && (
                <div className="mb-4">
                  <div className="flex items-start space-x-3">
                    <span className="text-gray-400 mt-1">📞</span>
                    <div>
                      <p className="font-medium text-white">Phone</p>
                      <a href={`tel:${venue.contact}`} className="text-blue-400 hover:text-blue-300 hover:underline">
                        {venue.contact}
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {venue.email && (
                <div className="mb-4">
                  <div className="flex items-start space-x-3">
                    <span className="text-gray-400 mt-1">✉️</span>
                    <div>
                      <p className="font-medium text-white">Email</p>
                      <a href={`mailto:${venue.email}`} className="text-blue-400 hover:text-blue-300 hover:underline">
                        {venue.email}
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {venue.bookTable && (
                <div className="mb-4">
                  <div className="flex items-start space-x-3">
                    <span className="text-gray-400 mt-1">🍽️</span>
                    <div>
                      <p className="font-medium text-white">Reservations</p>
                      <a 
                        href={venue.bookTable} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="inline-block bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors font-medium mt-2"
                      >
                        Book a Table
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-gray-900 rounded-lg shadow-lg p-6 border border-gray-800">
              <h3 className="text-xl font-bold mb-4 text-white">Quick Actions</h3>
              
              <div className="space-y-3">
                {venue.address && (
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(venue.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full bg-gray-700 text-white text-center py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors border border-gray-600"
                  >
                    Get Directions
                  </a>
                )}
                
                {venue.contact && (
                  <a
                    href={`tel:${venue.contact}`}
                    className="block w-full bg-gray-700 text-white text-center py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors border border-gray-600"
                  >
                    Call Now
                  </a>
                )}
                
                <button className="block w-full bg-gray-700 text-white text-center py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors border border-gray-600">
                  Share Venue
                </button>
              </div>
            </div>

            {/* Rating Summary */}
            <div className="bg-gray-900 rounded-lg shadow-lg p-6 border border-gray-800">
              <h3 className="text-xl font-bold mb-4 text-white">Rating</h3>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-400 mb-2">
                  {venue.rating}/5
                </div>
                <div className="flex justify-center mb-2">
                  {renderStars(venue.rating)}
                </div>
                <p className="text-gray-400 text-sm">Based on user reviews</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
