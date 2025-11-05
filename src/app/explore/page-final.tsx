'use client'
import { useState, useEffect } from 'react'
import { collection, getDocs } from 'firebase/firestore'
import { db, isFirebaseReady } from '@/lib/firebase'

// Venue interface matching your Firebase structure
interface Venue {
  id: string
  name: string
  address: string
  description?: string
  img?: string
  contact?: string
}

// VenuesCarousel Component
const VenuesCarousel = ({ venues }: { venues: Venue[] }) => {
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
            className="absolute left-2 top-1/2 transform -translate-y-1/2 z-10 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
          >
            ←
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 z-10 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
          >
            →
          </button>
        </>
      )}

      {/* Venues Grid */}
      <div className="grid grid-cols-3 gap-4 p-4">
        {getCurrentPageVenues().map((venue) => (
          <div key={venue.id} className="bg-gray-800 rounded-lg overflow-hidden">
            <div className="aspect-square relative">
              {venue.img ? (
                <img 
                  src={venue.img} 
                  alt={venue.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                  <span className="text-gray-400 text-4xl">🏢</span>
                </div>
              )}
            </div>
            <div className="p-3">
              <h3 className="text-white font-semibold text-sm mb-1 truncate">{venue.name}</h3>
              <p className="text-gray-400 text-xs truncate">{venue.address}</p>
              {venue.contact && (
                <p className="text-purple-400 text-xs mt-1">{venue.contact}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Dots */}
      {totalPages > 1 && (
        <div className="flex justify-center space-x-2 pb-4">
          {Array.from({ length: totalPages }).map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex ? 'bg-purple-500' : 'bg-gray-600'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function ExplorePage() {
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    console.log('[EXPLORE] Starting useEffect - Firebase ready:', isFirebaseReady)
    
    const fetchVenues = async () => {
      try {
        if (!isFirebaseReady || !db) {
          console.log('[EXPLORE] Firebase not ready')
          setError('Firebase not ready')
          setLoading(false)
          return
        }

        console.log('[EXPLORE] Fetching venues from Firebase...')
        const venuesCollection = collection(db, 'venues')
        const venueSnapshot = await getDocs(venuesCollection)
        
        console.log('[EXPLORE] Got snapshot with', venueSnapshot.size, 'documents')
        
        const venueList: Venue[] = []
        venueSnapshot.forEach((doc) => {
          console.log('[EXPLORE] Processing venue:', doc.id, doc.data())
          venueList.push({
            id: doc.id,
            ...doc.data()
          } as Venue)
        })

        console.log('[EXPLORE] Final venue list:', venueList.length, 'venues')
        setVenues(venueList)
        setLoading(false)
        
      } catch (err) {
        console.error('[EXPLORE] Error fetching venues:', err)
        setError(`Error: ${err}`)
        setLoading(false)
      }
    }

    // Small delay to ensure Firebase is fully initialized
    setTimeout(fetchVenues, 1000)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white">
        <div className="bg-gray-900 p-4 border-b border-gray-700">
          <h1 className="text-white text-2xl font-bold text-center">Explore</h1>
          <p className="text-xs text-gray-500 text-center mt-1">
            Firebase Ready: {isFirebaseReady ? 'YES' : 'NO'}
          </p>
        </div>
        
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-lg">Loading venues...</p>
            <p className="text-sm text-gray-400 mt-2">Please wait...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 text-white">
        <div className="bg-gray-900 p-4 border-b border-gray-700">
          <h1 className="text-white text-2xl font-bold text-center">Explore</h1>
        </div>
        <div className="p-4 text-center text-red-400">
          <p>Error: {error}</p>
          <p className="text-sm mt-2">Firebase Ready: {isFirebaseReady ? 'YES' : 'NO'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="bg-gray-900 p-4 border-b border-gray-700">
        <h1 className="text-white text-2xl font-bold text-center">Explore</h1>
        <p className="text-xs text-gray-500 text-center mt-1">
          Found {venues.length} venues from Firebase
        </p>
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M16.65 10.65a6 6 0 11-12 0 6 6 0 0112 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Map Integration Placeholder */}
      <div className="mx-4 mb-6 bg-gray-800 rounded-lg h-64 flex flex-col items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-purple-500 border-t-transparent rounded-full mb-4"></div>
        <p className="text-white text-lg mb-2">Loading map...</p>
        <p className="text-gray-400 text-sm">Map integration coming soon</p>
      </div>

      {/* Venues Section */}
      <div className="mx-4 mb-6">
        <h2 className="text-white text-xl font-bold mb-4">Venues Near You</h2>
        {venues.length > 0 ? (
          <VenuesCarousel venues={venues} />
        ) : (
          <div className="text-center text-gray-400 py-8">
            <p>No venues found</p>
          </div>
        )}
      </div>
    </div>
  )
}
