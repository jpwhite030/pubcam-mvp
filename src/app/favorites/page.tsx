'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeftIcon, HeartIcon, TrashIcon, MapPinIcon, StarIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import { doc, updateDoc, arrayRemove } from 'firebase/firestore'
import { db } from '@/lib/firebase'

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

export default function FavoritesPage() {
  const { user, loading, updateUserFavorites } = useAuth()
  const router = useRouter()
  const [venues, setVenues] = useState<Venue[]>([])
  const [favoriteVenues, setFavoriteVenues] = useState<Venue[]>([])
  const [loadingVenues, setLoadingVenues] = useState(true)
  const [removingId, setRemovingId] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  // Fetch venues and filter favorites
  useEffect(() => {
    const fetchFavorites = async () => {
      if (!user?.favorites || user.favorites.length === 0) {
        setLoadingVenues(false)
        return
      }

      try {
        const response = await fetch('/api/venues')
        if (response.ok) {
          const allVenues = await response.json()
          const userFavorites = allVenues.filter((venue: Venue) => 
            user.favorites?.includes(venue.id)
          )
          setVenues(allVenues)
          setFavoriteVenues(userFavorites)
        }
      } catch (error) {
        console.error('Error fetching favorites:', error)
      } finally {
        setLoadingVenues(false)
      }
    }

    if (user) {
      fetchFavorites()
    }
  }, [user])

  const removeFromFavorites = async (venueId: string) => {
    if (!user || !db) return
    
    setRemovingId(venueId)
    try {
      // Update Firestore
      await updateDoc(doc(db, 'users', user.id), {
        favorites: arrayRemove(venueId)
      })
      
      // Update local state
      setFavoriteVenues(prev => prev.filter(venue => venue.id !== venueId))
      
      // Update user context in real-time
      const newFavorites = (user.favorites || []).filter(id => id !== venueId)
      updateUserFavorites(newFavorites)
    } catch (error) {
      console.error('Error removing favorite:', error)
    } finally {
      setRemovingId(null)
    }
  }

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
            href="/profile"
            className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            <span>Back to Profile</span>
          </Link>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold">My Favorites</h1>
            <span className="text-gray-400">
              {favoriteVenues.length} venue{favoriteVenues.length !== 1 ? 's' : ''}
            </span>
          </div>

          {loadingVenues ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-900 rounded-lg p-6 animate-pulse">
                  <div className="w-full h-48 bg-gray-800 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-800 rounded mb-2"></div>
                  <div className="h-3 bg-gray-800 rounded mb-2 w-3/4"></div>
                  <div className="h-3 bg-gray-800 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : favoriteVenues.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favoriteVenues.map((venue) => (
                <div key={venue.id} className="relative">
                  <Link
                    href={`/venue/${encodeURIComponent(venue.id)}`}
                    className="block bg-gray-900 rounded-lg overflow-hidden border border-gray-800 hover:border-purple-500 transition-colors cursor-pointer"
                  >
                    {/* Venue Image */}
                    <div className="relative h-48 bg-gray-800">
                      {venue.img && venue.img.trim() !== '' ? (
                        <img
                          src={
                            venue.img.startsWith('data:') 
                              ? venue.img 
                              : `/api/proxy-image?url=${encodeURIComponent(venue.img)}`
                          }
                          alt={venue.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            target.style.display = 'none'
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-500">
                          <MapPinIcon className="h-12 w-12" />
                        </div>
                      )}
                    </div>

                    {/* Venue Info */}
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold text-white line-clamp-1">
                          {venue.name}
                        </h3>
                        <div className="flex items-center space-x-1 ml-2">
                          <StarIcon className="h-4 w-4 text-yellow-500 fill-current" />
                          <span className="text-sm text-gray-300">{venue.rating}</span>
                        </div>
                      </div>

                      <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                        {venue.description || 'No description available'}
                      </p>

                      <div className="flex items-center text-gray-400 text-sm mb-3">
                        <MapPinIcon className="h-4 w-4 mr-1" />
                        <span className="line-clamp-1">{venue.address || 'Address not available'}</span>
                      </div>

                      {/* Tags */}
                      {venue.tags && venue.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {venue.tags.slice(0, 3).map((tag, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-purple-600/20 text-purple-300 text-xs rounded-full"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                  
                  {/* Remove from favorites button - positioned absolutely */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeFromFavorites(venue.id);
                    }}
                    disabled={removingId === venue.id}
                    className="absolute top-3 right-3 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors disabled:opacity-50 z-10"
                    title="Remove from favorites"
                  >
                    {removingId === venue.id ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <TrashIcon className="h-5 w-5 text-white" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="bg-gray-900 rounded-lg p-12 text-center border border-gray-800">
              <HeartIcon className="h-16 w-16 text-gray-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">No favorites yet</h2>
              <p className="text-gray-400 mb-6">
                Start exploring venues and streams to add them to your favorites
              </p>
              <Link
                href="/venues"
                className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors inline-block"
              >
                Browse Venues
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
