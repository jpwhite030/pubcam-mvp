'use client'

import { useEffect, useState, useRef } from 'react'
import { venueService, type Venue } from '@/lib/database'

// Extend Window interface for Google Maps
declare global {
  interface Window {
    google: any
    initVenueMap: () => void
    venueMarkers?: Array<{
      marker: any
      venue: Venue
      infoWindow: any
    }>
  }
}

interface VenueMapProps {
  venues?: Venue[]
  height?: string
  showVenueList?: boolean
  center?: { lat: number; lng: number }
  zoom?: number
  onVenueClick?: (venue: Venue) => void
}

// Helper function to get color based on venue type
function getVenueColor(type: string): string {
  const lowerType = type.toLowerCase()
  switch (lowerType) {
    case 'bar':
    case 'pub':
      return '#3b82f6' // blue
    case 'restaurant':
      return '#ef4444' // red
    case 'cafe':
      return '#f59e0b' // amber
    case 'nightclub':
    case 'club':
      return '#8b5cf6' // purple
    case 'hotel':
      return '#10b981' // emerald
    default:
      return '#6b7280' // gray
  }
}

// Create venue list sidebar
function createVenueList(venues: Venue[], map: any, onVenueClick?: (venue: Venue) => void) {
  const existingList = document.getElementById('venue-map-list')
  if (existingList) {
    existingList.remove()
  }

  const venueListContainer = document.createElement('div')
  venueListContainer.id = 'venue-map-list'
  venueListContainer.className = 'mt-4 bg-gray-800 rounded-lg p-4'
  
  const listTitle = document.createElement('h3')
  listTitle.className = 'text-lg font-semibold mb-3 text-white'
  listTitle.textContent = `Venue Directory (${venues.length})`
  venueListContainer.appendChild(listTitle)

  const venueList = document.createElement('div')
  venueList.className = 'space-y-2 max-h-64 overflow-y-auto'

  venues.forEach((venue, index) => {
    const venueItem = document.createElement('div')
    venueItem.className = 'bg-gray-700 rounded p-3 cursor-pointer hover:bg-gray-600 transition-colors'
    
    venueItem.innerHTML = `
      <div class="flex items-start space-x-3">
        <div class="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white" 
             style="background-color: ${getVenueColor(venue.type)}">
          ${index + 1}
        </div>
        <div class="flex-1 min-w-0">
          <h4 class="text-sm font-medium text-white truncate">${venue.name}</h4>
          <p class="text-xs text-gray-300 truncate">${venue.address || 'No address available'}</p>
          <p class="text-xs text-gray-400">${venue.type || 'Venue'}</p>
        </div>
      </div>
    `

    venueItem.addEventListener('click', () => {
      const markerData = window.venueMarkers?.find(m => m.venue.id === venue.id)
      if (markerData) {
        // Center map on venue
        map.setCenter(markerData.marker.getPosition())
        map.setZoom(15)
        
        // Open info window
        markerData.infoWindow.open(map, markerData.marker)
        
        // Highlight selected venue in list
        document.querySelectorAll('#venue-map-list > div > div').forEach((el, i) => {
          if (i === index) {
            el.classList.add('ring-2', 'ring-blue-500')
          } else {
            el.classList.remove('ring-2', 'ring-blue-500')
          }
        })

        // Call custom click handler if provided
        if (onVenueClick) {
          onVenueClick(venue)
        }
      }
    })

    venueList.appendChild(venueItem)
  })

  venueListContainer.appendChild(venueList)
  
  const mapContainer = document.getElementById('venue-map')
  if (mapContainer && mapContainer.parentNode) {
    mapContainer.parentNode.insertBefore(venueListContainer, mapContainer.nextSibling)
  }
}

export default function VenueMap({ 
  venues: propVenues, 
  height = '400px', 
  showVenueList = true,
  center,
  zoom,
  onVenueClick 
}: VenueMapProps) {
  const [venues, setVenues] = useState<Venue[]>(propVenues || [])
  const [loading, setLoading] = useState(!propVenues)
  const [mapLoaded, setMapLoaded] = useState(false)
  const mapRef = useRef<any>(null)

  useEffect(() => {
    if (!propVenues) {
      const fetchVenues = async () => {
        try {
          const venueList = await venueService.getVenues()
          console.log('Fetched venues for map:', venueList)
          setVenues(venueList)
        } catch (error) {
          console.error('Error fetching venues:', error)
        } finally {
          setLoading(false)
        }
      }
      fetchVenues()
    } else {
      setVenues(propVenues)
      setLoading(false)
    }
  }, [propVenues])

  useEffect(() => {
    if (loading || !venues.length) return

    const loadGoogleMaps = () => {
      if (window.google) {
        initializeMap()
        return
      }

      const script = document.createElement('script')
      script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&callback=initVenueMap`
      script.async = true
      script.defer = true
      
      window.initVenueMap = initializeMap
      document.head.appendChild(script)
    }

    const initializeMap = () => {
      const mapContainer = document.getElementById('venue-map')
      if (!mapContainer) return

      console.log('Initializing venue map with:', venues.length, 'venues')

      // Calculate center point from all venue coordinates
      const validCoordinates = venues
        .filter(v => v.coordinates?.lat && v.coordinates?.lng)
        .map(v => v.coordinates!)

      let mapCenter = center || { lat: -34.4251, lng: 150.8931 } // Default to Wollongong
      let mapZoom = zoom || 13

      if (validCoordinates.length > 0 && !center) {
        const avgLat = validCoordinates.reduce((sum, coord) => sum + coord.lat, 0) / validCoordinates.length
        const avgLng = validCoordinates.reduce((sum, coord) => sum + coord.lng, 0) / validCoordinates.length
        mapCenter = { lat: avgLat, lng: avgLng }
        mapZoom = validCoordinates.length === 1 ? 15 : 13
      }

      // Function to update venue coordinates in database (optional enhancement)
      const updateVenueCoordinates = async (venueId: string, lat: number, lng: number) => {
        try {
          // Only update if we have a valid venue ID and coordinates
          if (venueId && !isNaN(lat) && !isNaN(lng)) {
            await venueService.updateVenue(venueId, {
              coordinates: { lat, lng }
            })
            console.log(`✅ Updated coordinates for venue ${venueId}`)
          }
        } catch (error) {
          console.warn(`⚠️ Failed to update coordinates for venue ${venueId}:`, error)
        }
      }

      const map = new window.google.maps.Map(mapContainer, {
        center: mapCenter,
        zoom: mapZoom,
        styles: [
          {
            featureType: 'all',
            elementType: 'geometry',
            stylers: [{ color: '#1a1a1a' }]
          },
          {
            featureType: 'all',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#ffffff' }]
          },
          {
            featureType: 'all',
            elementType: 'labels.text.stroke',
            stylers: [{ color: '#000000' }]
          },
          {
            featureType: 'water',
            elementType: 'geometry',
            stylers: [{ color: '#2a2a2a' }]
          }
        ]
      })

      mapRef.current = map

      // Initialize geocoder for address lookup
      const geocoder = new window.google.maps.Geocoder()

      const addVenueMarker = (venue: Venue, index: number, lat: number, lng: number) => {
        console.log(`Adding marker ${index + 1}:`, venue.name, lat, lng, venue.address)
        
        // Create info window with venue details
        const infoWindow = new window.google.maps.InfoWindow({
          content: `
            <div class="p-3 max-w-xs bg-white rounded-lg shadow-lg">
              <h3 class="font-bold text-lg mb-2 text-gray-800">${venue.name}</h3>
              <p class="text-sm text-gray-600 mb-2">
                <span class="font-semibold">Address:</span><br/>
                ${venue.address || 'Address not available'}
              </p>
              <p class="text-sm text-gray-600 mb-2">
                <span class="font-semibold">Type:</span> ${venue.type || 'Venue'}
              </p>
              ${venue.rating ? `
                <p class="text-sm text-gray-600 mb-2">
                  <span class="font-semibold">Rating:</span> 
                  <span class="text-yellow-500">★</span> ${venue.rating}/5
                  ${venue.reviewCount ? `(${venue.reviewCount} reviews)` : ''}
                </p>
              ` : ''}
              ${venue.phone ? `
                <p class="text-sm text-gray-600 mb-2">
                  <span class="font-semibold">Phone:</span> ${venue.phone}
                </p>
              ` : ''}
              ${venue.description ? `
                <p class="text-sm text-gray-700 mt-2 line-clamp-2">${venue.description}</p>
              ` : ''}
              ${venue.website ? `
                <a href="${venue.website}" target="_blank" class="text-blue-500 hover:text-blue-700 text-sm mt-2 inline-block">
                  Visit Website →
                </a>
              ` : ''}
            </div>
          `
        })

        // Create custom marker with venue type
        const markerIcon = {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 12,
          fillColor: getVenueColor(venue.type),
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        }

        const marker = new window.google.maps.Marker({
          position: { lat, lng },
          map: map,
          title: venue.name,
          icon: markerIcon,
          label: {
            text: (index + 1).toString(),
            color: '#ffffff',
            fontSize: '12px',
            fontWeight: 'bold'
          }
        })

        // Add click listener to show info window
        marker.addListener('click', () => {
          infoWindow.open(map, marker)
          if (onVenueClick) {
            onVenueClick(venue)
          }
        })

        // Store markers for later reference
        if (!window.venueMarkers) {
          window.venueMarkers = []
        }
        window.venueMarkers.push({ marker, venue, infoWindow })
      }

      // Clear existing markers
      window.venueMarkers = []

      // Process venues and add markers with enhanced geocoding
      const geocodePromises: Promise<void>[] = []

      venues.forEach((venue, index) => {
        if (venue.coordinates?.lat && venue.coordinates?.lng) {
          // Venue has coordinates, add marker directly
          addVenueMarker(venue, index, venue.coordinates.lat, venue.coordinates.lng)
        } else if (venue.address && venue.address.trim()) {
          // Venue has address but no coordinates, geocode it
          const geocodePromise = new Promise<void>((resolve) => {
            geocoder.geocode({ address: venue.address }, (results: any, status: string) => {
              if (status === 'OK' && results[0]) {
                const location = results[0].geometry.location
                addVenueMarker(venue, index, location.lat(), location.lng())
                console.log(`✅ Geocoded "${venue.name}" at "${venue.address}" to:`, location.lat(), location.lng())
                
                // Update venue coordinates in database (optional enhancement)
                if (venue.id) {
                  updateVenueCoordinates(venue.id, location.lat(), location.lng())
                }
              } else {
                console.warn(`❌ Geocoding failed for "${venue.name}" at "${venue.address}":`, status)
                // Add marker with default location near Wollongong
                const defaultLat = -34.4251 + (Math.random() - 0.5) * 0.05 // Wollongong area
                const defaultLng = 150.8931 + (Math.random() - 0.5) * 0.05
                addVenueMarker(venue, index, defaultLat, defaultLng)
              }
              resolve()
            })
          })
          geocodePromises.push(geocodePromise)
        } else {
          // No coordinates or address, use default location
          console.warn(`⚠️ No address for venue "${venue.name}", using default location`)
          const defaultLat = -34.4251 + (Math.random() - 0.5) * 0.05 // Wollongong area
          const defaultLng = 150.8931 + (Math.random() - 0.5) * 0.05
          addVenueMarker(venue, index, defaultLat, defaultLng)
        }
      })

      // Wait for all geocoding to complete before updating the venue list
      Promise.all(geocodePromises).then(() => {
        console.log('✅ All venues processed and markers added')
        if (showVenueList) {
          setTimeout(() => {
            createVenueList(venues, map, onVenueClick)
          }, 1000)
        }
      })

      // Add venue list sidebar if requested
      if (showVenueList) {
        setTimeout(() => {
          createVenueList(venues, map, onVenueClick)
        }, 1000)
      }

      setMapLoaded(true)
    }

    loadGoogleMaps()
  }, [venues, loading, center, zoom, showVenueList, onVenueClick])

  return (
    <div className="w-full">
      <div 
        id="venue-map"
        className="w-full bg-gray-800 rounded-lg"
        style={{ height }}
      >
        {!mapLoaded && (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-2"></div>
              <p className="text-white">Loading map...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
