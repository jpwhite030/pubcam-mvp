'use client'

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix for default markers in Leaflet with React
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

interface Venue {
  id: string
  name: string
  address?: string
  type: string
  rating?: number
  tags?: string[]
  latitude?: number
  longitude?: number
  imageUrl?: string
  description?: string
  phoneNumber?: string
  website?: string
  openingHours?: string
}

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
            
            {venue.imageUrl && (
              <div className="w-full h-48 rounded-2xl overflow-hidden mb-4">
                <img 
                  src={venue.imageUrl} 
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

            {venue.phoneNumber && (
              <div className="flex items-center space-x-3">
                <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <p className="text-white/90 text-sm">{venue.phoneNumber}</p>
              </div>
            )}

            {venue.openingHours && (
              <div className="flex items-start space-x-3">
                <svg className="w-5 h-5 text-white/70 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx={12} cy={12} r={10} />
                  <path d="M12 6v6l4 2" />
                </svg>
                <p className="text-white/90 text-sm">{venue.openingHours}</p>
              </div>
            )}

            {venue.description && (
              <div className="space-y-2">
                <h3 className="text-white font-medium">About</h3>
                <p className="text-white/80 text-sm leading-relaxed">{venue.description}</p>
              </div>
            )}

            {venue.tags && venue.tags.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-white font-medium">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {venue.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-white/10 rounded-full text-white/80 text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-3 pt-4">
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
              <button className="flex-1 bg-blue-500/80 hover:bg-blue-500 border border-blue-400/30 rounded-xl py-3 px-4 text-center text-white font-medium transition-colors">
                Get Directions
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Custom venue marker icon
const createVenueIcon = (type: string) => {
  const getMarkerColor = (venueType: string) => {
    switch (venueType.toLowerCase()) {
      case 'bar': return '#3B82F6' // Blue
      case 'cocktail bar': return '#8B5CF6' // Purple
      case 'night club': return '#EF4444' // Red
      case 'restaurant': return '#10B981' // Green
      default: return '#6B7280' // Gray
    }
  }

  const color = getMarkerColor(type)
  
  return L.divIcon({
    html: `
      <div style="
        width: 24px;
        height: 24px;
        background-color: ${color};
        border: 2px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 8px;
          height: 8px;
          background-color: white;
          border-radius: 50%;
        "></div>
      </div>
    `,
    className: 'custom-venue-marker',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

export default function MapComponent() {
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [mapCenter, setMapCenter] = useState<[number, number]>([40.7128, -74.0060]) // Default to NYC
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)

  // Fetch venues
  useEffect(() => {
    const fetchVenues = async () => {
      try {
        const response = await fetch('/api/venues')
        if (response.ok) {
          const venueData = await response.json()
          // Add mock coordinates for venues that don't have them
          const venuesWithCoords = venueData.map((venue: Venue, index: number) => ({
            ...venue,
            latitude: venue.latitude || (40.7128 + (Math.random() - 0.5) * 0.1),
            longitude: venue.longitude || (-74.0060 + (Math.random() - 0.5) * 0.1),
          }))
          setVenues(venuesWithCoords)
        }
      } catch (error) {
        console.error('Error fetching venues:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchVenues()
  }, [])

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setUserLocation([latitude, longitude])
          setMapCenter([latitude, longitude])
        },
        (error) => {
          console.log('Geolocation error:', error)
          // Fallback to NYC coordinates
        }
      )
    }
  }, [])

  const handleMarkerClick = (venue: Venue) => {
    setSelectedVenue(venue)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedVenue(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading map...</div>
      </div>
    )
  }

  return (
    <div className="relative h-screen w-full">
      {/* Map Container */}
      <MapContainer
        center={mapCenter}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* User location marker */}
        {userLocation && (
          <Marker
            position={userLocation}
            icon={L.divIcon({
              html: `
                <div style="
                  width: 16px;
                  height: 16px;
                  background-color: #3B82F6;
                  border: 3px solid white;
                  border-radius: 50%;
                  box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                "></div>
              `,
              className: 'user-location-marker',
              iconSize: [16, 16],
              iconAnchor: [8, 8],
            })}
          >
            <Popup>
              <div className="text-sm font-medium">Your Location</div>
            </Popup>
          </Marker>
        )}

        {/* Venue markers */}
        {venues.map((venue) => (
          venue.latitude && venue.longitude && (
            <Marker
              key={venue.id}
              position={[venue.latitude, venue.longitude]}
              icon={createVenueIcon(venue.type)}
              eventHandlers={{
                click: () => handleMarkerClick(venue),
              }}
            >
              <Popup>
                <div className="text-sm">
                  <div className="font-medium">{venue.name}</div>
                  <div className="text-gray-600">{venue.type}</div>
                  {venue.rating && (
                    <div className="text-yellow-600">★ {venue.rating}/5</div>
                  )}
                </div>
              </Popup>
            </Marker>
          )
        ))}
      </MapContainer>

      {/* Map Controls */}
      <div className="absolute top-4 left-4 z-10 space-y-2">
        <button
          onClick={() => userLocation && setMapCenter(userLocation)}
          className="bg-white/90 backdrop-blur-sm hover:bg-white border border-gray-200 rounded-lg p-3 shadow-lg transition-colors"
          title="Center on your location"
        >
          <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <circle cx={12} cy={8} r={3} />
          </svg>
        </button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg">
        <h3 className="font-medium text-gray-900 mb-2">Venue Types</h3>
        <div className="space-y-2">
          {[
            { type: 'Bar', color: '#3B82F6' },
            { type: 'Cocktail Bar', color: '#8B5CF6' },
            { type: 'Night Club', color: '#EF4444' },
            { type: 'Restaurant', color: '#10B981' },
            { type: 'Other', color: '#6B7280' }
          ].map(({ type, color }) => (
            <div key={type} className="flex items-center space-x-2">
              <div
                className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: color }}
              />
              <span className="text-sm text-gray-700">{type}</span>
            </div>
          ))}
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
    </div>
  )
}
