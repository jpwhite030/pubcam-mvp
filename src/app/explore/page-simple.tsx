'use client'
import { useState, useEffect } from 'react'
import { collection, getDocs } from 'firebase/firestore'
import { db, isFirebaseReady } from '@/lib/firebase'

// Simple venue interface matching your Firebase structure
interface Venue {
  id: string
  name: string
  address: string
  description?: string
  img?: string
  contact?: string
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
          console.log('[EXPLORE] Firebase not ready, using fallback')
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

    fetchVenues()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-4">
        <h1 className="text-2xl font-bold text-center mb-4">Explore</h1>
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading venues from Firebase...</p>
          <p className="text-sm text-gray-400">Firebase Ready: {isFirebaseReady ? 'YES' : 'NO'}</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-4">
        <h1 className="text-2xl font-bold text-center mb-4">Explore</h1>
        <div className="text-center text-red-400">
          <p>Error: {error}</p>
          <p className="text-sm mt-2">Firebase Ready: {isFirebaseReady ? 'YES' : 'NO'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="p-4">
        <h1 className="text-2xl font-bold text-center mb-4">Explore</h1>
        <p className="text-center text-sm text-gray-400 mb-6">
          Found {venues.length} venues from Firebase
        </p>
        
        <div className="space-y-4">
          {venues.map((venue) => (
            <div key={venue.id} className="bg-gray-800 rounded-lg p-4">
              <div className="flex">
                {venue.img && (
                  <img 
                    src={venue.img} 
                    alt={venue.name}
                    className="w-20 h-20 rounded-lg object-cover mr-4"
                  />
                )}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white">{venue.name}</h3>
                  <p className="text-gray-400 text-sm">{venue.address}</p>
                  {venue.description && (
                    <p className="text-gray-300 text-sm mt-2 line-clamp-2">{venue.description}</p>
                  )}
                  {venue.contact && (
                    <p className="text-purple-400 text-sm mt-1">{venue.contact}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {venues.length === 0 && (
          <div className="text-center text-gray-400">
            <p>No venues found in Firebase</p>
          </div>
        )}
      </div>
    </div>
  )
}
