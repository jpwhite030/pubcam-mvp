'use client'

import { useState, useEffect } from 'react'
import { mockVenueService } from '@/lib/mock-database'
import type { Venue } from '@/lib/database'

// Simplified venue type for the explore page
interface ExploreVenue {
  id: string
  name: string
  lat: number
  lng: number
  type: string
  rating: number
  address: string
  description?: string
  photos?: string[]
  isOpen: boolean
}

// VenuesCarousel Component
const VenuesCarousel = ({ venues }: { venues: ExploreVenue[] }) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  
  if (!venues || venues.length === 0) {
    return (
      <div className="p-4 text-center text-gray-400">
        No venues to display
      </div>
    )
  }

  const itemsPerPage = 3
  const totalPages = Math.ceil(venues.length / itemsPerPage)

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % totalPages)
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + totalPages) % totalPages)
  }

  const getCurrentPageVenues = () => {
    const start = currentIndex * itemsPerPage
    return venues.slice(start, start + itemsPerPage)
  }

  const getVenueImage = (venue: ExploreVenue) => {
    if (venue.photos && venue.photos.length > 0) {
      return venue.photos[0]
    }
    // Default fallback image
    return 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=300&fit=crop'
  }

  return (
    <div className="relative">
      {/* Navigation Arrows */}
      {totalPages > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
          >
            ←
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
          >
            →
          </button>
        </>
      )}

      {/* Venues Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
        {getCurrentPageVenues().map((venue) => (
          <div key={venue.id} className="bg-gray-800 rounded-lg overflow-hidden">
            <div className="relative h-48">
              <img
                src={getVenueImage(venue)}
                alt={venue.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  console.log(`[IMAGE] Failed to load image for ${venue.name}`)
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=300&fit=crop'
                }}
              />
              <div className="absolute top-2 right-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  venue.isOpen 
                    ? 'bg-green-500 text-white' 
                    : 'bg-red-500 text-white'
                }`}>
                  {venue.isOpen ? 'Open' : 'Closed'}
                </span>
              </div>
            </div>
            <div className="p-4">
              <h3 className="text-white font-semibold text-lg mb-1">{venue.name}</h3>
              <p className="text-gray-400 text-sm mb-2">{venue.type}</p>
              <p className="text-gray-400 text-sm mb-2">{venue.address}</p>
              {venue.description && (
                <p className="text-gray-300 text-sm mb-2">{venue.description}</p>
              )}
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-yellow-400">★</span>
                  <span className="text-white ml-1">{venue.rating}</span>
                </div>
                <button className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700 transition-colors">
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Dots */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-4 space-x-2">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`w-2 h-2 rounded-full transition-colors ${
                i === currentIndex ? 'bg-purple-500' : 'bg-gray-600'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function ExplorePage() {
  const [venues, setVenues] = useState<ExploreVenue[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchVenues = async () => {
      console.log('[EXPLORE] Starting venue fetch...')
      
      try {
        // Always use mock service for now until Firebase is properly configured
        console.log('[EXPLORE] Using mock service')
        const venueList = await mockVenueService.getVenues()
        console.log('[EXPLORE] Received venues:', venueList?.length || 0)
        
        if (venueList && venueList.length > 0) {
          const mappedVenues: ExploreVenue[] = venueList.map((venue) => ({
            id: venue.id!,
            name: venue.name,
            lat: venue.coordinates?.lat || 40.7128,
            lng: venue.coordinates?.lng || -74.0060,
            type: venue.type,
            rating: venue.rating,
            address: venue.address,
            description: venue.description,
            photos: venue.photos,
            isOpen: venue.isOpen,
          }))
          
          console.log('[EXPLORE] Mapped venues:', mappedVenues.length)
          setVenues(mappedVenues)
        } else {
          console.log('[EXPLORE] No venues found')
          setError('No venues available')
        }
      } catch (error) {
        console.error('[EXPLORE] Error fetching venues:', error)
        setError('Failed to load venues')
      } finally {
        setLoading(false)
      }
    }

    fetchVenues()
  }, [])

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="bg-gray-900 p-4 border-b border-gray-700">
        <h1 className="text-white text-2xl font-bold text-center">Explore</h1>
      </div>

      {/* Search Bar */}
      <div className="p-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search venues..."
            className="w-full bg-gray-800 text-white px-4 py-3 pl-10 rounded-lg border border-gray-600 focus:border-purple-500 focus:outline-none"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Map Section */}
      <div className="relative h-64 bg-gray-800 m-4 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-2"></div>
          <p className="text-gray-400">Loading map...</p>
          <p className="text-xs text-gray-500 mt-1">Google Maps API integration pending</p>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="p-4 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-2"></div>
          <p className="text-gray-400">Loading venues...</p>
          <p className="text-xs text-gray-500 mt-2">Using demo data...</p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="p-4 text-center">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Debug Info */}
      {!loading && venues.length > 0 && (
        <div className="p-4 text-center">
          <p className="text-xs text-gray-500">
            Debug: Found {venues.length} venues
          </p>
        </div>
      )}

      {/* Venues Section */}
      {!loading && !error && venues.length > 0 && (
        <div className="mt-6">
          <div className="px-4 mb-4 flex items-center justify-between">
            <h2 className="text-white text-xl font-semibold">Your Favorites</h2>
            <span className="text-gray-400 text-sm">{venues.length} venues</span>
          </div>
          <VenuesCarousel venues={venues} />
        </div>
      )}

      {/* Bottom spacing */}
      <div className="h-20"></div>
    </div>
  )
}
