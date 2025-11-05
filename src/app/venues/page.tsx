'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { HeartIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore'
import { db } from '@/lib/firebase'

interface Venue {
  id: string
  name: string
  description: string
  address: string
  contact: string
  email: string
  hours: string
  img: string
  type: string
  rating: number
  tags: string[]
  priceRange: string
  features: string[]
}

export default function VenuesPage() {
  const { user, updateUserFavorites } = useAuth()
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [favoritingId, setFavoritingId] = useState<string | null>(null)

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        const response = await fetch('/api/venues')
        if (!response.ok) throw new Error('Failed to fetch venues')
        
        const venuesData = await response.json()
        setVenues(venuesData)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    fetchVenues()
  }, [])

  const filteredVenues = venues.filter(venue => {
    const matchesFilter = filter === 'All' || venue.type === filter
    const matchesSearch = venue.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (venue.address && venue.address.toLowerCase().includes(searchTerm.toLowerCase()))
    
    return matchesFilter && matchesSearch
  })

  const venueTypes = ['All', 'Cocktail Bar', 'Bar', 'Night Club']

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

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={`text-sm ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}>
        ★
      </span>
    ))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-xl text-white">Loading venues...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-400 mb-4">{error}</h1>
          <Link href="/" className="text-blue-400 hover:text-blue-300 hover:underline">
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-white mb-4">All Venues</h1>
          
          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search venues..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto">
              {venueTypes.map(type => (
                <button
                  key={type}
                  onClick={() => setFilter(type)}
                  className={`px-4 py-2 rounded-lg whitespace-nowrap ${
                    filter === type
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Venues Grid */}
      <div className="container mx-auto px-4 py-8">
        {filteredVenues.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No venues found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVenues.map(venue => (
              <div key={venue.id} className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden hover:border-gray-700 transition-all duration-200">
                {/* Image/Icon */}
                <div className="h-48 relative">
                  <Link href={`/venue/${encodeURIComponent(venue.id)}`}>
                    {venue.img && venue.img.trim() !== '' ? (
                      <img 
                        src={
                          venue.img.startsWith('data:') 
                            ? venue.img 
                            : `/api/proxy-image?url=${encodeURIComponent(venue.img)}`
                        }
                        alt={venue.name}
                        className="w-full h-full object-cover cursor-pointer"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center cursor-pointer">
                        <div className="text-white text-6xl opacity-80">
                          {venue.type === 'Hotel' ? '🏨' :
                           venue.type === 'Bar' ? '🍺' :
                           venue.type === 'Restaurant' ? '🍽️' :
                           venue.type === 'Cafe' ? '☕' :
                           venue.type === 'Service Station' ? '⛽' :
                           venue.type === 'Club' ? '🎵' : '🏢'}
                        </div>
                      </div>
                    )}
                  </Link>
                  
                  {/* Type Badge */}
                  <div className="absolute top-2 left-2">
                    <span className="bg-black/60 text-white px-2 py-1 rounded text-xs">
                      {venue.type}
                    </span>
                  </div>

                  {/* Favorite Button */}
                  {user && (
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        toggleFavorite(venue.id)
                      }}
                      disabled={favoritingId === venue.id}
                      className="absolute top-2 right-2 p-2 bg-black/60 rounded-full hover:bg-black/80 transition-colors disabled:opacity-50"
                      title={isFavorite(venue.id) ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      {favoritingId === venue.id ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : isFavorite(venue.id) ? (
                        <HeartSolidIcon className="h-5 w-5 text-red-500" />
                      ) : (
                        <HeartIcon className="h-5 w-5 text-white" />
                      )}
                    </button>
                  )}
                </div>

                {/* Content */}
                <Link href={`/venue/${encodeURIComponent(venue.id)}`}>
                  <div className="p-4 cursor-pointer">
                    <h3 className="text-lg font-semibold text-white mb-2 truncate">
                      {venue.name}
                    </h3>
                    
                    {/* Rating and Price */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        {renderStars(venue.rating)}
                        <span className="ml-1 text-sm text-gray-400">({venue.rating})</span>
                      </div>
                      <span className="text-sm font-medium text-gray-300">
                        {venue.priceRange}
                      </span>
                    </div>

                    {/* Address */}
                    {venue.address && (
                      <p className="text-sm text-gray-400 mb-2 truncate">
                        📍 {venue.address}
                      </p>
                    )}

                    {/* Tags */}
                    {venue.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {venue.tags.slice(0, 3).map((tag, index) => (
                          <span key={index} className="bg-blue-600/20 text-blue-400 px-2 py-1 rounded text-xs">
                            {tag}
                          </span>
                        ))}
                        {venue.tags.length > 3 && (
                          <span className="text-gray-500 text-xs">
                            +{venue.tags.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Description */}
                    {venue.description && (
                      <p className="text-sm text-gray-400 line-clamp-2">
                        {venue.description}
                      </p>
                    )}
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
