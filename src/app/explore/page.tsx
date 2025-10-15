'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { 
  MagnifyingGlassIcon,
  Bars3Icon,
  UserCircleIcon,
  MapIcon,
  ListBulletIcon,
  HomeIcon,
  CalendarIcon,
  StarIcon,
  EnvelopeIcon
} from '@heroicons/react/24/outline'

// Mock venue data with coordinates for map markers - Wollongong, Australia
const venues = [
  { id: 1, name: 'Novotel Wollongong Northbeach', lat: -34.4140, lng: 150.8970, type: 'hotel', rating: 4.5 },
  { id: 2, name: 'Diggies Beach Cafe', lat: -34.4158, lng: 150.9058, type: 'restaurant', rating: 4.2 },
  { id: 3, name: 'The Little Prince Cafe', lat: -34.4242, lng: 150.8930, type: 'cafe', rating: 4.3 },
  { id: 4, name: 'Harbour Front Restaurant', lat: -34.4200, lng: 150.9000, type: 'bar', rating: 4.1 },
  { id: 5, name: 'Wollongong Lighthouse', lat: -34.4195, lng: 150.9137, type: 'attraction', rating: 4.7 },
  { id: 6, name: 'Wollongong Art Gallery', lat: -34.4278, lng: 150.8930, type: 'gallery', rating: 4.4 },
  { id: 7, name: 'Crown Street Mall', lat: -34.4250, lng: 150.8940, type: 'shopping', rating: 4.0 },
  { id: 8, name: 'WIN Entertainment Centre', lat: -34.4289, lng: 150.8869, type: 'entertainment', rating: 4.3 },
  { id: 9, name: 'North Beach Bathers Pavilion', lat: -34.4140, lng: 150.9070, type: 'restaurant', rating: 4.4 },
  { id: 10, name: 'Nan Tien Temple', lat: -34.4483, lng: 150.8658, type: 'attraction', rating: 4.6 }
]

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

export default function ExplorePage() {
  const [mapLoaded, setMapLoaded] = useState(false)
  const mapRef = useRef<HTMLDivElement>(null)
  const [selectedVenue, setSelectedVenue] = useState<any>(null)

  useEffect(() => {
    // Load Google Maps API
    const loadGoogleMaps = () => {
      if (window.google) {
        initializeMap()
        return
      }

      const script = document.createElement('script')
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyDzHM_lMlBWewjxgc7_tdkGOyxC9NZZPIE&callback=initMap`
      script.async = true
      script.defer = true
      
      window.initMap = initializeMap
      document.head.appendChild(script)
    }

    const initializeMap = () => {
      if (!mapRef.current) return

      const map = new window.google.maps.Map(mapRef.current, {
        center: { lat: -34.4278, lng: 150.8930 }, // Wollongong, Australia
        zoom: 13
      })

      // Add markers for venues
      venues.forEach((venue) => {
        const marker = new window.google.maps.Marker({
          position: { lat: venue.lat, lng: venue.lng },
          map: map,
          title: venue.name,
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#ef4444',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
          }
        })

        marker.addListener('click', () => {
          setSelectedVenue(venue)
        })
      })

      setMapLoaded(true)
    }

    loadGoogleMaps()
  }, [])

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
        <button className="text-white">
          <Bars3Icon className="h-6 w-6" />
        </button>
        <h1 className="text-lg font-semibold">Explore</h1>
        <button className="text-white">
          <UserCircleIcon className="h-6 w-6" />
        </button>
      </div>

      {/* Map Container */}
      <div className="relative h-96">
        <div 
          ref={mapRef} 
          className="w-full h-full bg-gray-800"
          style={{ minHeight: '400px' }}
        />
        
        {/* Map/List Toggle */}
        <div className="absolute top-4 right-4 flex bg-gray-800 rounded-lg p-1 border border-gray-600">
          <button className="p-2 bg-gray-700 rounded text-white">
            <MapIcon className="h-5 w-5" />
          </button>
          <button className="p-2 text-gray-400 hover:text-white">
            <ListBulletIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Search Bar Overlay */}
        <div className="absolute top-4 left-4 right-16">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search venues..."
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>
      </div>

      {/* Favorites Section */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Favorites</h2>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {/* The Maverick Hotel Card */}
          <Link href="/venue/1" className="group">
            <div className="relative bg-gray-800 rounded-xl overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-orange-600 to-red-700 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-2">🏨</div>
                  <p className="text-sm font-medium">Hotel</p>
                </div>
              </div>
              
              {/* Venue Info */}
              <div className="p-3">
                <h3 className="font-semibold text-white group-hover:text-purple-400 transition-colors">
                  Novotel Wollongong
                </h3>
                <div className="flex items-center mt-1">
                  <StarIcon className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="text-sm text-gray-400 ml-1">4.5</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Hampton Card */}
          <Link href="/venue/2" className="group">
            <div className="relative bg-gray-800 rounded-xl overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-green-600 to-blue-700 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-2">🍽️</div>
                  <p className="text-sm font-medium">Restaurant</p>
                </div>
              </div>
              
              {/* Venue Info */}
              <div className="p-3">
                <h3 className="font-semibold text-white group-hover:text-purple-400 transition-colors">
                  Diggies Beach Cafe
                </h3>
                <div className="flex items-center mt-1">
                  <StarIcon className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="text-sm text-gray-400 ml-1">4.2</span>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700">
        <div className="flex items-center justify-around py-2">
          <Link href="/explore" className="flex flex-col items-center p-2 text-purple-400">
            <MapIcon className="h-6 w-6" />
            <span className="text-xs mt-1">Explore</span>
          </Link>
          
          <Link href="/events" className="flex flex-col items-center p-2 text-gray-400 hover:text-white">
            <EnvelopeIcon className="h-6 w-6" />
            <span className="text-xs mt-1">Events</span>
          </Link>
          
          <Link href="/" className="flex flex-col items-center p-2 text-gray-400 hover:text-white">
            <HomeIcon className="h-6 w-6" />
            <span className="text-xs mt-1">Home</span>
          </Link>
          
          <Link href="/favorites" className="flex flex-col items-center p-2 text-gray-400 hover:text-white">
            <StarIcon className="h-6 w-6" />
            <span className="text-xs mt-1">Favorites</span>
          </Link>
        </div>
      </div>

      {/* Selected Venue Popup */}
      {selectedVenue && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50">
          <div className="bg-gray-800 w-full rounded-t-xl p-6 transform transition-transform">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">{selectedVenue.name}</h3>
              <button 
                onClick={() => setSelectedVenue(null)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            
            <div className="flex items-center mb-4">
              <StarIcon className="h-5 w-5 text-yellow-400 fill-current" />
              <span className="text-lg ml-2">{selectedVenue.rating}</span>
              <span className="text-gray-400 ml-2">• {selectedVenue.type}</span>
            </div>
            
            <div className="flex space-x-4">
              <Link 
                href={`/venue/${selectedVenue.id}`}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold transition-colors text-center"
              >
                View Details
              </Link>
              <button className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-lg font-semibold transition-colors">
                Get Directions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
