'use client'

import { useEffect, useState } from 'react'

declare global {
  interface Window {
    google: any
    initMap: () => void
  }
}

interface Venue {
  id: string
  name: string
  address: string
  type: string
  rating: number
  coordinates?: {
    latitude: number
    longitude: number
  }
  lat?: number
  lng?: number
  description?: string
  priceRange?: string
}

export default function MapComponent() {
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null)

  // Fetch venues data
  useEffect(() => {
    async function fetchVenues() {
      try {
        const response = await fetch('/api/venues')
        if (response.ok) {
          const venuesData = await response.json()
          console.log('Fetched venues for map:', venuesData.length)
          setVenues(venuesData || [])
        }
      } catch (error) {
        console.error('Error fetching venues:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchVenues()
  }, [])

  // Initialize Google Maps
  useEffect(() => {
    if (loading || !venues.length) return

    const loadGoogleMaps = () => {
      if (window.google) {
        initializeMap()
        return
      }

      const script = document.createElement('script')
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap`
      script.async = true
      script.defer = true
      
      window.initMap = initializeMap
      document.head.appendChild(script)
    }

    const initializeMap = () => {
      const mapContainer = document.getElementById('google-map')
      if (!mapContainer) return

      console.log('Initializing map with venues:', venues.length)

      // Default center (NYC)
      const defaultCenter = { lat: 40.7128, lng: -74.0060 }
      
      // Find center based on venues if they have coordinates
      let center = defaultCenter
      const venuesWithCoords = venues.filter(venue => 
        (venue.coordinates?.latitude && venue.coordinates?.longitude) ||
        (venue.lat && venue.lng)
      )
      
      if (venuesWithCoords.length > 0) {
        const avgLat = venuesWithCoords.reduce((sum, venue) => 
          sum + (venue.coordinates?.latitude || venue.lat || 0), 0) / venuesWithCoords.length
        const avgLng = venuesWithCoords.reduce((sum, venue) => 
          sum + (venue.coordinates?.longitude || venue.lng || 0), 0) / venuesWithCoords.length
        center = { lat: avgLat, lng: avgLng }
      }

      const map = new window.google.maps.Map(mapContainer, {
        zoom: 12,
        center: center,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          },
          {
            featureType: 'road',
            elementType: 'labels.icon',
            stylers: [{ visibility: 'off' }]
          }
        ],
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
        zoomControl: true
      })

      // Add markers for each venue
      venues.forEach((venue) => {
        const lat = venue.coordinates?.latitude || venue.lat
        const lng = venue.coordinates?.longitude || venue.lng
        
        if (lat && lng) {
          const marker = new window.google.maps.Marker({
            position: { lat, lng },
            map: map,
            title: venue.name,
            icon: {
              url: '/api/placeholder/32/32',
              scaledSize: new window.google.maps.Size(32, 32),
              fillColor: '#8B5CF6',
              fillOpacity: 1,
              strokeColor: '#FFFFFF',
              strokeWeight: 2
            },
            animation: window.google.maps.Animation.DROP
          })

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div class="p-4 max-w-xs">
                <h3 class="font-bold text-lg text-gray-900 mb-2">${venue.name}</h3>
                <div class="space-y-2">
                  <p class="text-sm text-purple-600 font-medium">${venue.type}</p>
                  <p class="text-xs text-gray-600">${venue.address}</p>
                  ${venue.rating ? `
                    <div class="flex items-center">
                      <span class="text-yellow-500">★</span>
                      <span class="text-sm text-gray-700 ml-1">${venue.rating.toFixed(1)}</span>
                    </div>
                  ` : ''}
                  ${venue.priceRange ? `
                    <p class="text-xs text-green-600 font-medium">${venue.priceRange}</p>
                  ` : ''}
                  <a href="/venues/${venue.id}" 
                     class="inline-block mt-2 px-3 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700 transition-colors">
                    View Details
                  </a>
                </div>
              </div>
            `
          })

          marker.addListener('click', () => {
            infoWindow.open(map, marker)
            setSelectedVenue(venue)
          })

          // Add hover effect
          marker.addListener('mouseover', () => {
            marker.setIcon({
              url: '/api/placeholder/36/36',
              scaledSize: new window.google.maps.Size(36, 36),
              fillColor: '#7C3AED',
              fillOpacity: 1,
              strokeColor: '#FFFFFF',
              strokeWeight: 2
            })
          })

          marker.addListener('mouseout', () => {
            marker.setIcon({
              url: '/api/placeholder/32/32',
              scaledSize: new window.google.maps.Size(32, 32),
              fillColor: '#8B5CF6',
              fillOpacity: 1,
              strokeColor: '#FFFFFF',
              strokeWeight: 2
            })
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
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Venue Map</h1>
          <p className="text-gray-600">
            {loading 
              ? 'Loading venues...' 
              : `Discover ${venues.length} amazing venues near you`
            }
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Map */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">Interactive Map</h2>
                  <div className="text-sm text-gray-500">
                    {mapLoaded ? '🗺️ Map loaded' : '⏳ Loading map...'}
                  </div>
                </div>
              </div>
              <div id="google-map" className="w-full h-96 lg:h-[600px]">
                {loading && (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading venues...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Venue List Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Venues</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Click on map markers for details
                </p>
              </div>
              <div className="p-4 max-h-96 lg:max-h-[600px] overflow-y-auto">
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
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
                      <div 
                        key={venue.id} 
                        className={`border rounded-lg p-3 cursor-pointer transition-all hover:shadow-md ${
                          selectedVenue?.id === venue.id 
                            ? 'border-purple-500 bg-purple-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setSelectedVenue(venue)}
                      >
                        <h3 className="font-semibold text-gray-900 text-sm">{venue.name}</h3>
                        <p className="text-xs text-purple-600 font-medium mt-1">{venue.type}</p>
                        <p className="text-xs text-gray-500 mt-1">{venue.address}</p>
                        {venue.rating && (
                          <div className="flex items-center mt-2">
                            <span className="text-yellow-500 text-xs">★</span>
                            <span className="text-xs text-gray-600 ml-1">{venue.rating.toFixed(1)}</span>
                          </div>
                        )}
                        <a 
                          href={`/venues/${venue.id}`}
                          className="inline-block mt-2 text-xs text-purple-600 hover:text-purple-800 font-medium"
                          onClick={(e) => e.stopPropagation()}
                        >
                          View Details →
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-gray-400 text-2xl mb-4">🏢</div>
                    <p className="text-gray-500 text-sm">No venues found</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 text-center shadow">
            <div className="text-2xl font-bold text-purple-600">{venues.length}</div>
            <div className="text-sm text-gray-500">Total Venues</div>
          </div>
          <div className="bg-white rounded-lg p-4 text-center shadow">
            <div className="text-2xl font-bold text-blue-600">
              {venues.filter(v => (v.coordinates?.latitude && v.coordinates?.longitude) || (v.lat && v.lng)).length}
            </div>
            <div className="text-sm text-gray-500">On Map</div>
          </div>
          <div className="bg-white rounded-lg p-4 text-center shadow">
            <div className="text-2xl font-bold text-green-600">
              {venues.filter(v => v.rating && v.rating >= 4).length}
            </div>
            <div className="text-sm text-gray-500">Highly Rated</div>
          </div>
          <div className="bg-white rounded-lg p-4 text-center shadow">
            <div className="text-2xl font-bold text-yellow-600">
              {[...new Set(venues.map(v => v.type))].length}
            </div>
            <div className="text-sm text-gray-500">Categories</div>
          </div>
        </div>
      </div>
    </div>
  )
}
