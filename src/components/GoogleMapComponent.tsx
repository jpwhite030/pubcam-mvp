'use client'

import { useEffect, useState, useRef, useCallback } from 'react'

interface Venue {
  id: string
  name: string
  address?: string
  type?: string
  rating?: number
  tags?: string[]
  latitude?: number
  longitude?: number
  lat?: number
  lng?: number
  coordinates?: { latitude?: number; longitude?: number; lat?: number; lng?: number } | null
  imageUrl?: string
  img?: string
  description?: string
  phoneNumber?: string
  contact?: string
  website?: string
  bookingUrl?: string
  bookTable?: string
  openingHours?: string
}

interface GoogleMapComponentProps {
  venues: Venue[]
  height?: string
}

// Apple Glass Modal Component
interface AppleGlassModalProps {
  venue: Venue
  isOpen: boolean
  onClose: () => void
}

const AppleGlassModal = ({ venue, isOpen, onClose }: AppleGlassModalProps) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative max-w-md w-full max-h-[80vh] overflow-y-auto">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl">
          {/* Header */}
          <div className="relative p-6 pb-4">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            {(venue.imageUrl || venue.img) && (
              <div className="w-full h-48 rounded-2xl overflow-hidden mb-4">
                <img 
                  src={venue.imageUrl || venue.img} 
                  alt={venue.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            
            <h2 className="text-2xl font-bold text-white mb-2">{venue.name}</h2>
            <p className="text-white/70 text-sm">{venue.type}</p>
          </div>

          {/* Content */}
          <div className="px-6 pb-6 space-y-4">
            {venue.address && (
              <div className="flex items-start space-x-3">
                <svg className="w-5 h-5 text-white/70 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <circle cx={12} cy={8} r={3} />
                </svg>
                <p className="text-white/90 text-sm">{venue.address}</p>
              </div>
            )}

            {venue.rating && (
              <div className="flex items-center space-x-3">
                <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
                <p className="text-white/90 text-sm">{venue.rating}/5</p>
              </div>
            )}

            {(venue.phoneNumber || venue.contact) && (
              <div className="flex items-center space-x-3">
                <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <p className="text-white/90 text-sm">{venue.phoneNumber || venue.contact}</p>
              </div>
            )}

            {venue.description && (
              <div className="space-y-2">
                <h3 className="text-white font-medium">About</h3>
                <p className="text-white/80 text-sm leading-relaxed">{venue.description}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col space-y-3 pt-4">
              <div className="flex space-x-3">
                {venue.website && (
                  <a
                    href={venue.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl py-3 px-4 text-center text-white font-medium transition-colors"
                  >
                    Visit Website
                  </a>
                )}
                <button 
                  onClick={() => {
                    // Navigate to venue profile - you can customize this URL structure
                    window.open(`/venues/${venue.id || venue.name?.toLowerCase().replace(/\s+/g, '-')}`, '_blank')
                  }}
                  className="flex-1 bg-purple-600/80 hover:bg-purple-600 border border-purple-500/30 rounded-xl py-3 px-4 text-center text-white font-medium transition-colors"
                >
                  View Profile
                </button>
              </div>
              
              {/* Book Now Button */}
              {(venue.bookingUrl || venue.bookTable) && (
                <a
                  href={venue.bookingUrl || venue.bookTable}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-onboarding="book-now-button"
                  className="w-full bg-green-600/80 hover:bg-green-600 border border-green-500/30 rounded-xl py-3 px-4 text-center text-white font-semibold transition-colors flex items-center justify-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Book Now</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function GoogleMapComponent({ venues, height = '400px' }: GoogleMapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const [userLocation, setUserLocation] = useState<google.maps.LatLng | null>(null)
  const [hoveredVenue, setHoveredVenue] = useState<Venue | null>(null)
  const [hoverPosition, setHoverPosition] = useState<{ x: number; y: number } | null>(null)
  const [geocodedVenues, setGeocodedVenues] = useState<Venue[]>([])
  const [isGeocoding, setIsGeocoding] = useState(false)

  // Geocode venue addresses to get coordinates
  const geocodeVenues = async (venueList: Venue[]): Promise<Venue[]> => {
    if (!window.google?.maps?.Geocoder) return venueList

    const geocoder = new google.maps.Geocoder()
    const geocodedList: Venue[] = []

    for (const venue of venueList) {
      // PRIORITY 1: If venue has Firebase coordinates (latitude/longitude), use them (most accurate)
      if (venue.latitude && venue.longitude) {
        geocodedList.push({
          ...venue,
          lat: venue.latitude,
          lng: venue.longitude
        })
        console.log(`✅ Using Firebase coordinates for ${venue.name}: ${venue.latitude}, ${venue.longitude}`)
        continue
      }

      // PRIORITY 2: If venue has legacy coordinates (lat/lng), use them
      if (venue.lat && venue.lng) {
        geocodedList.push(venue)
        console.log(`✅ Using legacy coordinates for ${venue.name}: ${venue.lat}, ${venue.lng}`)
        continue
      }

      // PRIORITY 3: If venue has an address, geocode it (less accurate than coordinates)
      if (venue.address) {
        try {
          console.log(`🔍 Geocoding address for ${venue.name}: ${venue.address}`)
          const result = await new Promise<google.maps.GeocoderResult[]>((resolve, reject) => {
            geocoder.geocode(
              { 
                address: venue.address + ', Wollongong, NSW, Australia' // Add region context
              },
              (results, status) => {
                if (status === 'OK' && results) {
                  resolve(results)
                } else {
                  reject(new Error(`Geocoding failed: ${status}`))
                }
              }
            )
          })

          if (result[0]?.geometry?.location) {
            const location = result[0].geometry.location
            geocodedList.push({
              ...venue,
              lat: location.lat(),
              lng: location.lng()
            })
            console.log(`✅ Geocoded ${venue.name}: ${location.lat()}, ${location.lng()}`)
          } else {
            // Fallback to Wollongong area with random offset
            const fallbackLat = -34.4278 + (Math.random() - 0.5) * 0.01
            const fallbackLng = 150.8931 + (Math.random() - 0.5) * 0.01
            geocodedList.push({
              ...venue,
              lat: fallbackLat,
              lng: fallbackLng
            })
            console.log(`⚠️ Geocoding failed for ${venue.name}, using fallback coordinates: ${fallbackLat}, ${fallbackLng}`)
          }
        } catch (error) {
          console.error(`❌ Error geocoding ${venue.name}:`, error)
          // Fallback to Wollongong area with random offset
          const fallbackLat = -34.4278 + (Math.random() - 0.5) * 0.01
          const fallbackLng = 150.8931 + (Math.random() - 0.5) * 0.01
          geocodedList.push({
            ...venue,
            lat: fallbackLat,
            lng: fallbackLng
          })
          console.log(`🔄 Using fallback coordinates for ${venue.name}: ${fallbackLat}, ${fallbackLng}`)
        }

        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100))
      } else {
        // PRIORITY 4: No coordinates or address, use fallback coordinates in Wollongong area
        const fallbackLat = -34.4278 + (Math.random() - 0.5) * 0.01
        const fallbackLng = 150.8931 + (Math.random() - 0.5) * 0.01
        geocodedList.push({
          ...venue,
          lat: fallbackLat,
          lng: fallbackLng
        })
        console.log(`ℹ️ No coordinates or address for ${venue.name}, using fallback coordinates: ${fallbackLat}, ${fallbackLng}`)
      }
    }

    return geocodedList
  }

  // Load Google Maps API
  useEffect(() => {
    console.log('🗺️ Google Maps API Key available:', !!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY)
    
    if (window.google && window.google.maps) {
      console.log('✅ Google Maps already loaded')
      setIsLoaded(true)
      return
    }

    console.log('📥 Loading Google Maps API...')
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`
    script.async = true
    script.defer = true
    script.onload = () => {
      console.log('✅ Google Maps API loaded successfully')
      setIsLoaded(true)
    }
    script.onerror = (error) => {
      console.error('❌ Failed to load Google Maps API:', error)
    }
    document.head.appendChild(script)

    return () => {
      document.head.removeChild(script)
    }
  }, [])

  // Initialize map
  useEffect(() => {
    console.log('🗺️ Map initialization check:', { isLoaded, mapRef: !!mapRef.current, map: !!map })
    if (!isLoaded || !mapRef.current || map) return

    console.log('🗺️ Initializing Google Map...')
    // Default center (Wollongong, Australia)
    const defaultCenter = { lat: -34.4278, lng: 150.8931 }

    const googleMap = new google.maps.Map(mapRef.current, {
      center: defaultCenter,
      zoom: 13,
      styles: [
        {
          "elementType": "geometry",
          "stylers": [{"color": "#1d2c4d"}]
        },
        {
          "elementType": "labels.text.fill",
          "stylers": [{"color": "#8ec3b9"}]
        },
        {
          "elementType": "labels.text.stroke",
          "stylers": [{"color": "#1a3646"}]
        },
        {
          "featureType": "administrative.country",
          "elementType": "geometry.stroke",
          "stylers": [{"color": "#4b6878"}]
        },
        {
          "featureType": "administrative.land_parcel",
          "elementType": "labels.text.fill",
          "stylers": [{"color": "#64779e"}]
        },
        {
          "featureType": "administrative.province",
          "elementType": "geometry.stroke",
          "stylers": [{"color": "#4b6878"}]
        },
        {
          "featureType": "landscape.man_made",
          "elementType": "geometry.stroke",
          "stylers": [{"color": "#334e87"}]
        },
        {
          "featureType": "landscape.natural",
          "elementType": "geometry",
          "stylers": [{"color": "#023e58"}]
        },
        {
          "featureType": "poi",
          "elementType": "geometry",
          "stylers": [{"color": "#283d6a"}]
        },
        {
          "featureType": "poi",
          "elementType": "labels.text.fill",
          "stylers": [{"color": "#6f9ba5"}]
        },
        {
          "featureType": "poi",
          "elementType": "labels.text.stroke",
          "stylers": [{"color": "#1d2c4d"}]
        },
        {
          "featureType": "poi.park",
          "elementType": "geometry.fill",
          "stylers": [{"color": "#023e58"}]
        },
        {
          "featureType": "poi.park",
          "elementType": "labels.text.fill",
          "stylers": [{"color": "#3C7680"}]
        },
        {
          "featureType": "road",
          "elementType": "geometry",
          "stylers": [{"color": "#304a7d"}]
        },
        {
          "featureType": "road",
          "elementType": "labels.text.fill",
          "stylers": [{"color": "#98a5be"}]
        },
        {
          "featureType": "road",
          "elementType": "labels.text.stroke",
          "stylers": [{"color": "#1d2c4d"}]
        },
        {
          "featureType": "road.highway",
          "elementType": "geometry",
          "stylers": [{"color": "#2c6675"}]
        },
        {
          "featureType": "road.highway",
          "elementType": "geometry.stroke",
          "stylers": [{"color": "#255763"}]
        },
        {
          "featureType": "road.highway",
          "elementType": "labels.text.fill",
          "stylers": [{"color": "#b0d5ce"}]
        },
        {
          "featureType": "road.highway",
          "elementType": "labels.text.stroke",
          "stylers": [{"color": "#023e58"}]
        },
        {
          "featureType": "transit",
          "elementType": "labels.text.fill",
          "stylers": [{"color": "#98a5be"}]
        },
        {
          "featureType": "transit",
          "elementType": "labels.text.stroke",
          "stylers": [{"color": "#1d2c4d"}]
        },
        {
          "featureType": "transit.line",
          "elementType": "geometry.fill",
          "stylers": [{"color": "#283d6a"}]
        },
        {
          "featureType": "transit.station",
          "elementType": "geometry",
          "stylers": [{"color": "#3a4762"}]
        },
        {
          "featureType": "water",
          "elementType": "geometry",
          "stylers": [{"color": "#0e1626"}]
        },
        {
          "featureType": "water",
          "elementType": "labels.text.fill",
          "stylers": [{"color": "#4e6d70"}]
        }
      ]
    })

    console.log('✅ Google Map initialized successfully')
    setMap(googleMap)

    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userPos = new google.maps.LatLng(
            position.coords.latitude,
            position.coords.longitude
          )
          setUserLocation(userPos)
          googleMap.setCenter(userPos)
        },
        (error) => {
          console.log('Geolocation error:', error)
        }
      )
    }
  }, [isLoaded, map])

  // Geocode venues when they change
  useEffect(() => {
    if (!isLoaded || !venues.length) return

    console.log('🗺️ Received venues for mapping:', venues.length)
    venues.forEach((venue, index) => {
      console.log(`📍 Venue ${index + 1}: ${venue.name}`, {
        latitude: venue.latitude,
        longitude: venue.longitude,
        lat: venue.lat,
        lng: venue.lng,
        coordinates: venue.coordinates,
        address: venue.address
      })
    })

    const processVenues = async () => {
      setIsGeocoding(true)
      try {
        const geocoded = await geocodeVenues(venues)
        setGeocodedVenues(geocoded)
      } catch (error) {
        console.error('Error processing venues:', error)
        setGeocodedVenues(venues) // Fallback to original venues
      } finally {
        setIsGeocoding(false)
      }
    }

    processVenues()
  }, [venues, isLoaded])

  // Add venue markers
  useEffect(() => {
    if (!map || !geocodedVenues.length) {
      console.log('🚫 No map or geocoded venues:', { map: !!map, geocodedVenues: geocodedVenues.length })
      return
    }

    console.log('🗺️ Creating markers for venues:', geocodedVenues.length)
    const markers: google.maps.Marker[] = []

    geocodedVenues.forEach((venue, index) => {
      console.log(`📍 Processing venue ${index + 1}/${geocodedVenues.length}: ${venue.name}`, {
        lat: venue.lat,
        lng: venue.lng,
        latitude: venue.latitude,
        longitude: venue.longitude,
        hasCoordinates: !!(venue.lat && venue.lng)
      })

      // Use venue coordinates (should be available after geocoding)
      if (!venue.lat || !venue.lng) {
        console.log(`⚠️ Skipping ${venue.name} - no coordinates available`)
        return // Skip venues without coordinates
      }

      const lat = venue.lat
      const lng = venue.lng
      console.log(`✅ Creating marker for ${venue.name} at ${lat}, ${lng}`)

      // Get marker color based on venue type
      const getMarkerColor = (type: string) => {
        const lowerType = type?.toLowerCase() || ''
        if (lowerType.includes('night') || lowerType.includes('club')) {
          return '#8B5CF6' // Purple for nightclubs
        } else if (lowerType.includes('cocktail')) {
          return '#FF8C00' // Orange for cocktail bars
        } else if (lowerType.includes('pub') || lowerType.includes('hotel')) {
          return '#22C55E' // Green for pubs
        } else if (lowerType.includes('bar')) {
          return '#EC4899' // Pink for bars
        }
        return '#6B7280' // Gray for other venues
      }

      const color = getMarkerColor(venue.type || '')
      
      // Create custom dot marker instead of pin
      const marker = new google.maps.Marker({
        position: { lat, lng },
        map,
        title: venue.name,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: color,
          fillOpacity: 0.9,
          strokeColor: '#FFFFFF',
          strokeWeight: 2
        }
      })



      console.log(`✅ Marker created for ${venue.name} at position ${lat}, ${lng}`)

      // Add hover events
      marker.addListener('mouseover', () => {
        setHoveredVenue(venue)
        
        // Enlarge dot on hover
        marker.setIcon({
          path: google.maps.SymbolPath.CIRCLE,
          scale: 12,
          fillColor: color,
          fillOpacity: 1,
          strokeColor: '#FFFFFF',
          strokeWeight: 3
        })
      })

      marker.addListener('mouseout', () => {
        setHoveredVenue(null)
        setHoverPosition(null)
        
        // Return to normal size
        marker.setIcon({
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: color,
          fillOpacity: 0.9,
          strokeColor: '#FFFFFF',
          strokeWeight: 2
        })
      })

      // Keep click functionality
      marker.addListener('click', () => {
        setSelectedVenue(venue)
        setIsModalOpen(true)
      })

      markers.push(marker)
    })

    console.log(`🎯 Total markers created: ${markers.length}`)

    // Add user location marker if available
    if (userLocation) {
      const userMarker = new google.maps.Marker({
        position: userLocation,
        map,
        title: 'Your Location',
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#3B82F6',
          fillOpacity: 1,
          strokeWeight: 3,
          strokeColor: '#ffffff',
        },
      })
      markers.push(userMarker)
    }

    // Cleanup markers on unmount
    return () => {
      markers.forEach(marker => marker.setMap(null))
    }
  }, [map, geocodedVenues, userLocation])

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedVenue(null)
  }

  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden mb-6" style={{ height }}>
      <div className="relative h-full w-full">
        {!isLoaded ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin h-8 w-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <div className="text-white">Loading Google Maps...</div>
            </div>
          </div>
        ) : isGeocoding ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <div className="text-white">Geocoding venue addresses...</div>
              <div className="text-gray-400 text-sm mt-2">Converting addresses to map coordinates</div>
            </div>
          </div>
        ) : (
          <div ref={mapRef} className="w-full h-full" />
        )}

        {/* Map Controls */}
        <div className="absolute top-4 left-4 z-10 space-y-2">
          <button
            onClick={() => userLocation && map?.setCenter(userLocation)}
            className="bg-white/90 backdrop-blur-sm hover:bg-white border border-gray-200 rounded-lg p-3 shadow-lg transition-colors"
            title="Center on your location"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <circle cx={12} cy={8} r={3} />
            </svg>
          </button>
        </div>

        {/* Venue Key */}
        <div className="absolute bottom-4 left-4 z-10 bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg">
          <h3 className="font-medium text-gray-900 mb-2">Venue Key</h3>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <div
                className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: '#8B5CF6' }}
              />
              <span className="text-sm text-gray-700">Nightclubs</span>
            </div>
            <div className="flex items-center space-x-2">
              <div
                className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: '#22C55E' }}
              />
              <span className="text-sm text-gray-700">Pubs</span>
            </div>
            <div className="flex items-center space-x-2">
              <div
                className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: '#FF8C00' }}
              />
              <span className="text-sm text-gray-700">Cocktail Bars</span>
            </div>
            <div className="flex items-center space-x-2">
              <div
                className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: '#EC4899' }}
              />
              <span className="text-sm text-gray-700">Bars</span>
            </div>
          </div>
        </div>

        {/* Apple Glass Modal */}
        {selectedVenue && (
          <AppleGlassModal
            venue={selectedVenue}
            isOpen={isModalOpen}
            onClose={handleCloseModal}
          />
        )}

        {/* Custom Hover Tooltip */}
        {hoveredVenue && (
          <div
            className="fixed z-50 pointer-events-none"
            style={{
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          >
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-6 max-w-md w-96">
              {/* Header */}
              <div className="relative pb-4">
                {(hoveredVenue.imageUrl || hoveredVenue.img) && (
                  <div className="w-full h-48 rounded-2xl overflow-hidden mb-4">
                    <img 
                      src={hoveredVenue.imageUrl || hoveredVenue.img} 
                      alt={hoveredVenue.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                
                <h2 className="text-2xl font-bold text-white mb-2">{hoveredVenue.name}</h2>
                <p className="text-white/70 text-sm">{hoveredVenue.type}</p>
              </div>

              {/* Content */}
              <div className="space-y-4">
                {hoveredVenue.address && (
                  <div className="flex items-start space-x-3">
                    <svg className="w-5 h-5 text-white/70 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <circle cx={12} cy={8} r={3} />
                    </svg>
                    <p className="text-white/90 text-sm">{hoveredVenue.address}</p>
                  </div>
                )}

                {hoveredVenue.rating && (
                  <div className="flex items-center space-x-3">
                    <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                    <p className="text-white/90 text-sm">{hoveredVenue.rating}/5</p>
                  </div>
                )}

                {(hoveredVenue.phoneNumber || hoveredVenue.contact) && (
                  <div className="flex items-center space-x-3">
                    <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <p className="text-white/90 text-sm">{hoveredVenue.phoneNumber || hoveredVenue.contact}</p>
                  </div>
                )}

                {hoveredVenue.description && (
                  <div className="space-y-2">
                    <h3 className="text-white font-medium">About</h3>
                    <p className="text-white/80 text-sm leading-relaxed">{hoveredVenue.description}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
