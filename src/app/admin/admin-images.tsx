'use client'
import { useState, useEffect } from 'react'
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore'
import { db, isFirebaseReady } from '@/lib/firebase'

interface Venue {
  id: string
  name: string
  img?: string
  address?: string
}

const suggestedImages = {
  'Humber': {
    url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop&crop=center',
    description: 'Modern restaurant/bar interior'
  },
  'La La La\'s': {
    url: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=400&h=300&fit=crop&crop=center', 
    description: 'Cozy cafe/restaurant atmosphere'
  },
  'The Servo': {
    url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&crop=center',
    description: 'Modern service station'
  },
  'undefined': {
    url: 'https://images.unsplash.com/photo-1574391884720-bbc954f54e1b?w=400&h=300&fit=crop&crop=center',
    description: 'Dark bar interior (for Black Cockatoo)'
  }
}

const venueNameFixes = {
  'undefined': 'The Black Cockatoo Bar'
}

export default function AdminImages() {
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchVenues()
  }, [])

  const fetchVenues = async () => {
    try {
      if (!isFirebaseReady || !db) {
        setMessage('Firebase not ready')
        setLoading(false)
        return
      }

      const venuesSnapshot = await getDocs(collection(db, 'venues'))
      const venueList: Venue[] = []
      
      venuesSnapshot.forEach((doc) => {
        venueList.push({
          id: doc.id,
          ...doc.data()
        } as Venue)
      })

      setVenues(venueList)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching venues:', error)
      setMessage(`Error: ${error}`)
      setLoading(false)
    }
  }

  const updateVenueImage = async (venueId: string, venueName: string, imageUrl: string) => {
    if (!db) {
      setMessage('Firebase not ready')
      return
    }

    setUpdating(venueId)
    try {
      await updateDoc(doc(db, 'venues', venueId), {
        img: imageUrl
      })
      
      setMessage(`✅ Successfully updated ${venueName}`)
      fetchVenues() // Refresh the list
    } catch (error) {
      console.error('Error updating venue:', error)
      setMessage(`❌ Error updating ${venueName}: ${error}`)
    }
    setUpdating(null)
  }

  const fixVenueNameAndImage = async (venueId: string, currentName: string, newName: string, imageUrl: string) => {
    if (!db) {
      setMessage('Firebase not ready')
      return
    }

    setUpdating(venueId)
    try {
      await updateDoc(doc(db, 'venues', venueId), {
        name: newName,
        img: imageUrl
      })
      
      setMessage(`✅ Successfully fixed ${newName} (was "${currentName}")`)
      fetchVenues() // Refresh the list
    } catch (error) {
      console.error('Error fixing venue:', error)
      setMessage(`❌ Error fixing ${newName}: ${error}`)
    }
    setUpdating(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-6">Admin - Venue Images</h1>
          <div className="text-center py-8">Loading venues...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Admin - Venue Images</h1>
        
        {message && (
          <div className={`p-4 rounded mb-6 ${
            message.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {message}
          </div>
        )}

        <div className="grid gap-6">
          {venues.map(venue => {
            const suggestion = suggestedImages[venue.name as keyof typeof suggestedImages]
            const hasImage = venue.img && venue.img.trim() !== ''
            const needsNameFix = venueNameFixes[venue.name as keyof typeof venueNameFixes]
            
            return (
              <div key={venue.id} className={`bg-white rounded-lg shadow p-6 ${needsNameFix ? 'border-2 border-red-300' : ''}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className={`text-xl font-semibold ${needsNameFix ? 'text-red-600' : ''}`}>
                      {venue.name}
                      {needsNameFix && (
                        <span className="ml-2 text-sm text-red-500 font-normal">
                          (⚠️ Name Issue)
                        </span>
                      )}
                    </h3>
                    {venue.address && (
                      <p className="text-gray-600 text-sm mt-1">{venue.address}</p>
                    )}
                    
                    {needsNameFix && (
                      <div className="mt-2 p-3 bg-red-50 rounded border border-red-200">
                        <p className="text-red-700 text-sm">
                          <strong>Issue:</strong> This venue's name is stored as "undefined"
                        </p>
                        <p className="text-red-600 text-sm mt-1">
                          <strong>Should be:</strong> {needsNameFix}
                        </p>
                      </div>
                    )}
                    
                    <div className="mt-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        Current Image:
                      </p>
                      {hasImage ? (
                        <div className="flex items-center space-x-3">
                          <img 
                            src={`/api/proxy-image?url=${encodeURIComponent(venue.img!)}`}
                            alt={venue.name}
                            className="w-16 h-16 object-cover rounded"
                          />
                          <span className="text-green-600">✅ Has image</span>
                        </div>
                      ) : (
                        <span className="text-orange-600">⚠️ No image (showing emoji icon)</span>
                      )}
                    </div>
                  </div>

                  {suggestion && (
                    <div className="ml-6 flex-shrink-0">
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        Suggested Image:
                      </p>
                      <div className="text-center">
                        <img 
                          src={`/api/proxy-image?url=${encodeURIComponent(suggestion.url)}`}
                          alt={suggestion.description}
                          className="w-32 h-24 object-cover rounded mb-2"
                        />
                        <p className="text-xs text-gray-500 mb-3">
                          {suggestion.description}
                        </p>
                        {needsNameFix ? (
                          <button
                            onClick={() => fixVenueNameAndImage(venue.id, venue.name, needsNameFix, suggestion.url)}
                            disabled={updating === venue.id}
                            className={`px-4 py-2 rounded text-white text-sm font-medium ${
                              updating === venue.id
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-red-500 hover:bg-red-600'
                            }`}
                          >
                            {updating === venue.id ? 'Fixing...' : 'Fix Name & Add Image'}
                          </button>
                        ) : (
                          <button
                            onClick={() => updateVenueImage(venue.id, venue.name, suggestion.url)}
                            disabled={updating === venue.id}
                            className={`px-4 py-2 rounded text-white text-sm font-medium ${
                              updating === venue.id
                                ? 'bg-gray-400 cursor-not-allowed'
                                : hasImage 
                                  ? 'bg-orange-500 hover:bg-orange-600'
                                  : 'bg-blue-500 hover:bg-blue-600'
                            }`}
                          >
                            {updating === venue.id ? 'Updating...' : hasImage ? 'Replace Image' : 'Add Image'}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">Instructions:</h3>
          <ul className="text-blue-700 text-sm space-y-1">
            <li>• Venues without images will show emoji icons in the carousel</li>
            <li>• Click "Add Image" to apply the suggested image</li>
            <li>• Click "Replace Image" to update existing images</li>
            <li>• Images are loaded through our proxy to avoid CORS issues</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
