'use client'
import { useState, useEffect } from 'react'
import { firebaseVenueService, type FirebaseVenue } from '@/lib/firebase-venue-service'
import { isFirebaseReady } from '@/lib/firebase'

// Display venue type for the UI
interface DisplayVenue {
  id: string
  name: string
  image: string
  type?: string
  rating?: number
  address?: string
  isOpen?: boolean
  description?: string
}

// VenuesCarousel Component
const VenuesCarousel = ({ venues }: { venues: DisplayVenue[] }) => {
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
                src={venue.image}
                alt={venue.name}
                className="w-full h-full object-cover"
                onError={(e) => {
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
  const [venues, setVenues] = useState<DisplayVenue[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log('[EXPLORE] Component is mounting!')
    
    const loadVenues = async () => {
      try {
        console.log('[EXPLORE] Checking Firebase readiness...')
        
        if (isFirebaseReady) {
          console.log('[EXPLORE] Firebase is ready, fetching venues from database...')
          const firebaseVenues = await firebaseVenueService.getVenues()
          
          if (firebaseVenues.length > 0) {
            console.log('[EXPLORE] Firebase venues loaded:', firebaseVenues.length)
            // Convert Firebase venues to display format
            const displayVenues: DisplayVenue[] = firebaseVenues.map(venue => ({
              id: venue.id || 'unknown',
              name: venue.name,
              image: venue.img || 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=300&fit=crop',
              type: venue.type || 'Bar',
              rating: venue.rating || 4.0,
              address: venue.address,
              isOpen: venue.isOpen !== false, // default to true if not specified
              description: venue.description
            }))
            setVenues(displayVenues)
            setLoading(false)
            return
          }
        }
        
        console.log('[EXPLORE] Using test venues as fallback...')
        // Fallback test data
        const testVenues: DisplayVenue[] = [
          {
            id: '1',
            name: 'The Rooftop Bar',
            type: 'Bar',
            rating: 4.5,
            address: '123 Main St, Downtown',
            isOpen: true,
            image: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=300&fit=crop'
          },
          {
            id: '2',
            name: 'Craft Coffee House',
            type: 'Cafe',
            rating: 4.2,
            address: '456 Oak Ave, Midtown',
            isOpen: true,
            image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop'
          },
          {
            id: '3',
            name: 'Night Club Pulse',
            type: 'Nightclub',
            rating: 4.0,
            address: '789 Party Blvd, Entertainment District',
            isOpen: false,
            image: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=400&h=300&fit=crop'
          },
          {
            id: '4',
            name: 'Brewhouse & Grill',
            type: 'Restaurant',
            rating: 4.3,
            address: '321 Brewery Lane, Historic District',
            isOpen: true,
            image: 'https://images.unsplash.com/photo-1533900298318-6b8da08a523e?w=400&h=300&fit=crop'
          },
          {
            id: '5',
            name: 'Jazz Corner',
            type: 'Music Venue',
            rating: 4.7,
            address: '567 Music Row, Arts Quarter',
            isOpen: true,
            image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop'
          },
          {
            id: '6',
            name: 'Sports Central',
            type: 'Sports Bar',
            rating: 3.9,
            address: '890 Stadium Way, Sports District',
            isOpen: true,
            image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop'
          }
        ]

        setVenues(testVenues)
        setLoading(false)
        console.log('[EXPLORE] Test venues loaded successfully!')
        
      } catch (error) {
        console.error('[EXPLORE] Error loading venues:', error)
        setLoading(false)
      }
    }

    loadVenues()
  }, [])

  console.log('[EXPLORE] Rendering - Loading:', loading, 'Venues:', venues.length)

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="bg-gray-900 p-4 border-b border-gray-700">
        <h1 className="text-white text-2xl font-bold text-center">Explore</h1>
        <p className="text-xs text-gray-500 text-center mt-1">
          Loading: {loading ? 'true' : 'false'} | Venues: {venues.length}
        </p>
      </div>

      {/* Debug Info */}
      <div className="p-4 bg-blue-900 text-white text-sm">
        <p>Firebase Ready: {isFirebaseReady ? 'YES' : 'NO'}</p>
        <button 
          onClick={async () => {
            console.log('[DEBUG] Manual venue fetch triggered')
            try {
              const venues = await firebaseVenueService.getVenues()
              console.log('[DEBUG] Manual fetch result:', venues.length, 'venues')
            } catch (error) {
              console.error('[DEBUG] Manual fetch error:', error)
            }
          }}
          className="mt-2 px-4 py-2 bg-purple-600 rounded text-white"
        >
          Test Firebase Connection
        </button>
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
          <p className="text-xs text-gray-500 mt-1">Map integration coming soon</p>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="p-4 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-2"></div>
          <p className="text-gray-400">Loading venues...</p>
          <p className="text-xs text-gray-500 mt-2">Please wait...</p>
        </div>
      )}

      {/* Venues Section */}
      {!loading && venues.length > 0 && (
        <div className="mt-6">
          <div className="px-4 mb-4 flex items-center justify-between">
            <h2 className="text-white text-xl font-semibold">Your Favorites</h2>
            <span className="text-gray-400 text-sm">{venues.length} venues</span>
          </div>
          <VenuesCarousel venues={venues} />
        </div>
      )}

      {/* Empty State */}
      {!loading && venues.length === 0 && (
        <div className="p-4 text-center">
          <p className="text-gray-400">No venues found</p>
        </div>
      )}

      {/* Bottom spacing */}
      <div className="h-20"></div>
    </div>
  )
}
