'use client'

import { useState } from 'react'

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
  imageUrl?: string
  img?: string
  description?: string
  phoneNumber?: string
  contact?: string
  website?: string
  openingHours?: string
}

interface SimpleMapProps {
  venues: Venue[]
  height?: string
}

export default function SimpleMap({ venues, height = '400px' }: SimpleMapProps) {
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null)

  // Mock coordinates for venues
  const venuesWithCoords = venues.map((venue, index) => ({
    ...venue,
    latitude: venue.latitude || venue.lat || (40.7128 + (index * 0.01)),
    longitude: venue.longitude || venue.lng || (-74.0060 + (index * 0.01)),
  }))

  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden mb-6" style={{ height }}>
      <div className="relative h-full w-full">
        {/* Map Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
          <div className="text-center">
            <div className="text-white text-xl mb-4">🗺️ Interactive Map</div>
            <div className="text-gray-300 text-sm mb-6">
              {venues.length} venues in your area
            </div>
            
            {/* Venue Grid */}
            <div className="grid grid-cols-2 gap-3 max-w-md">
              {venues.slice(0, 4).map((venue) => (
                <div 
                  key={venue.id}
                  className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-3 hover:bg-white/20 transition-colors cursor-pointer"
                  onClick={() => setSelectedVenue(venue)}
                >
                  <div className="text-white font-medium text-sm">{venue.name}</div>
                  <div className="text-gray-300 text-xs">{venue.type}</div>
                  {venue.rating && (
                    <div className="text-yellow-400 text-xs">★ {venue.rating.toFixed(1)}</div>
                  )}
                </div>
              ))}
            </div>
            
            {venues.length > 4 && (
              <div className="text-gray-400 text-xs mt-3">
                +{venues.length - 4} more venues
              </div>
            )}
          </div>
        </div>

        {/* Selected Venue Modal */}
        {selectedVenue && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 max-w-sm w-full">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-white text-lg font-bold">{selectedVenue.name}</h3>
                <button 
                  onClick={() => setSelectedVenue(null)}
                  className="text-white/70 hover:text-white"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-2">
                <div className="text-gray-300 text-sm">{selectedVenue.type}</div>
                {selectedVenue.address && (
                  <div className="text-gray-300 text-sm">📍 {selectedVenue.address}</div>
                )}
                {selectedVenue.rating && (
                  <div className="text-yellow-400 text-sm">★ {selectedVenue.rating.toFixed(1)}/5</div>
                )}
                {selectedVenue.description && (
                  <div className="text-gray-300 text-sm mt-3">{selectedVenue.description}</div>
                )}
              </div>
              
              <button 
                onClick={() => setSelectedVenue(null)}
                className="w-full mt-4 py-2 bg-blue-600/80 hover:bg-blue-600 rounded-lg text-white font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
