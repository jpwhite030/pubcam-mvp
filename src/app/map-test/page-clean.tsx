'use client'

import { useEffect, useState } from 'react'
import { venueService, type Venue } from '@/lib/database'

declare global {
  interface Window {
    google: any
    initMap: () => void
  }
}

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
        zoom: 12,
        center: { lat: 40.7128, lng: -74.0060 }, // NYC center
        styles: [
          {
            featureType: 'poi',
            stylers: [{ visibility: 'off' }]
          }
        ]
      })

      // Add markers for each venue
      venues.forEach((venue) => {
        if (venue.coordinates) {
          const marker = new window.google.maps.Marker({
            position: venue.coordinates,
            map: map,
            title: venue.name,
            icon: {
              url: '/api/placeholder/32/32',
              scaledSize: new window.google.maps.Size(32, 32)
            }
          })

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div class="p-2">
                <h3 class="font-bold">${venue.name}</h3>
                <p class="text-sm text-gray-600">${venue.type}</p>
                <p class="text-xs text-gray-500">${venue.address}</p>
              </div>
            `
          })

          marker.addListener('click', () => {
            infoWindow.open(map, marker)
          })
        }
      })

      setMapLoaded(true)
    }

    loadGoogleMaps()
  }, [venues, loading])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Map Test Page</h1>
          <p className="text-gray-600">Testing Google Maps integration with venue data</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Map */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-4 border-b">
                <h2 className="text-xl font-semibold">Venue Locations</h2>
                <p className="text-sm text-gray-600">
                  {loading ? 'Loading venues...' : `${venues.length} venues found`}
                </p>
              </div>
              <div id="test-map" className="w-full h-96">
                {loading && (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading map...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Venue List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md">
              <div className="p-4 border-b">
                <h2 className="text-xl font-semibold">Venues</h2>
              </div>
              <div className="p-4 max-h-96 overflow-y-auto">
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded mb-1"></div>
                        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      </div>
                    ))}
                  </div>
                ) : venues.length > 0 ? (
                  <div className="space-y-4">
                    {venues.map((venue) => (
                      <div key={venue.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                        <h3 className="font-semibold text-gray-900">{venue.name}</h3>
                        <p className="text-sm text-purple-600">{venue.type}</p>
                        <p className="text-xs text-gray-500">{venue.address}</p>
                        {venue.coordinates && (
                          <p className="text-xs text-gray-400">
                            {venue.coordinates.lat.toFixed(4)}, {venue.coordinates.lng.toFixed(4)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No venues found</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
