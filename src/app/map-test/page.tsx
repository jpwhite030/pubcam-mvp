'use client'

import { useEffect, useState } from 'react'
import { venueService, type Venue } from '@/lib/database'

export default function MapTestPage() {
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [mapLoaded, setMapLoaded] = useState(false)

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        const venueList = await venueService.getVenues()
        console.log('Fetched venues for map test:', venueList)
        setVenues(venueList)
      } catch (error) {
        console.error('Error fetching venues:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchVenues()
  }, [])

  useEffect(() => {
    if (loading) return

    const loadGoogleMaps = () => {
      if (window.google) {
        initializeMap()
        return
      }

      const script = document.createElement('script')
      script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&callback=initMap`
      script.async = true
      script.defer = true
      
      window.initMap = initializeMap
      document.head.appendChild(script)
    }

    const initializeMap = () => {
      const mapContainer = document.getElementById('test-map')
      if (!mapContainer) return

      console.log('Initializing test map with venues:', venues.length)

      const map = new window.google.maps.Map(mapContainer, {
        center: { lat: 47.6062, lng: -122.3321 }, // Seattle
        zoom: 12
      })

      venues.forEach((venue, index) => {
        const lat = venue.coordinates?.lat || 47.6062 + (Math.random() - 0.5) * 0.01
        const lng = venue.coordinates?.lng || -122.3321 + (Math.random() - 0.5) * 0.01
        
        console.log(`Adding marker ${index + 1}:`, venue.name, lat, lng)
        
        new window.google.maps.Marker({
          position: { lat, lng },
          map: map,
          title: venue.name,
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 15,
            fillColor: '#7c3aed',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 3,
          }
        })
      })

      setMapLoaded(true)
    }

    loadGoogleMaps()
  }, [venues, loading])

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Map Test Page</h1>
        
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Debug Info</h2>
          <div className="space-y-2 text-sm">
            <p>Loading: {loading ? 'Yes' : 'No'}</p>
            <p>Venues loaded: {venues.length}</p>
            <p>Map loaded: {mapLoaded ? 'Yes' : 'No'}</p>
            <p>Google Maps API Key: {process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? 'Present' : 'Missing'}</p>
          </div>
        </div>

        {venues.length > 0 && (
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Venues ({venues.length})</h2>
            <div className="space-y-2 text-sm max-h-40 overflow-y-auto">
              {venues.map((venue, index) => (
                <div key={venue.id} className="flex justify-between">
                  <span>{index + 1}. {venue.name}</span>
                  <span>
                    {venue.coordinates?.lat ? 
                      `${venue.coordinates.lat.toFixed(4)}, ${venue.coordinates.lng.toFixed(4)}` : 
                      'No coordinates'
                    }
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Test Map</h2>
          <div 
            id="test-map"
            className="w-full h-96 bg-gray-700 rounded-lg"
          >
            {!mapLoaded && (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-2"></div>
                  <p>Loading map...</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
