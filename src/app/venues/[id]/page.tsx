'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'

interface Venue {
  id: string
  name: string
  description: string
  address: string
  contact: string
  email: string
  hours: string
  img: string
  imageUrl: string
  type: string
  rating: number
  tags: string[]
  priceRange: string
  features: string[]
  website?: string
  bookingUrl?: string
}

interface Event {
  id: string
  title: string
  date: string
  time: string
  image: string
  freeEntry?: boolean
  description: string
}

// Mock events data - replace with actual API call
const mockEvents: Event[] = [
  {
    id: '1',
    title: 'FRAT PARTY Mondays',
    date: '2025-10-28',
    time: '9:00 PM',
    image: '/api/placeholder/300/200',
    freeEntry: true,
    description: 'Join us for the wildest Monday night party!'
  },
  {
    id: '2',
    title: 'TRIVIA Tuesdays',
    date: '2025-10-29',
    time: '7:00 PM',
    image: '/api/placeholder/300/200',
    freeEntry: true,
    description: 'Test your knowledge at our weekly trivia night!'
  }
]

// Mock busyness data
const busynessData = [
  { day: 'Sun', level: 20 },
  { day: 'Mon', level: 85 },
  { day: 'Tue', level: 45 },
  { day: 'Wed', level: 60 },
  { day: 'Thu', level: 75 },
  { day: 'Fri', level: 95 },
  { day: 'Sat', level: 90 }
]

export default function VenueProfilePage() {
  const params = useParams()
  const [venue, setVenue] = useState<Venue | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchVenue = async () => {
      try {
        const response = await fetch('/api/venues')
        if (!response.ok) throw new Error('Failed to fetch venues')
        
        const venuesData = await response.json()
        
        // Find venue by ID or name
        const foundVenue = venuesData.find((v: Venue) => 
          v.id === params.id || 
          v.name?.toLowerCase().replace(/\s+/g, '-') === params.id
        )
        
        if (!foundVenue) {
          throw new Error('Venue not found')
        }
        
        setVenue(foundVenue)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchVenue()
    }
  }, [params.id])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-purple-500 border-t-transparent rounded-full"></div>
      </div>
    )
  }

  if (error || !venue) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Venue Not Found</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <Link href="/venues" className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-colors">
            Back to Venues
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header Section */}
      <div className="relative bg-gradient-to-r from-purple-900/20 to-pink-900/20 px-6 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-start">
            {/* Left side - Venue Info */}
            <div className="flex-1 max-w-2xl">
              <h1 className="text-6xl font-bold text-white mb-4">{venue.name}</h1>
              <p className="text-xl text-gray-300 leading-relaxed">
                {venue.address}, {venue.type}, Line Length, Opening Hours & What's On
              </p>
              
              {/* Share Button */}
              <button className="mt-6 bg-gray-700/50 hover:bg-gray-600/50 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                </svg>
                <span>Share</span>
              </button>
            </div>

            {/* Right side - Venue Logo */}
            <div className="flex-shrink-0 ml-8">
              <div className="w-64 h-64 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold shadow-2xl">
                {venue.img || venue.imageUrl ? (
                  <img 
                    src={venue.img || venue.imageUrl}
                    alt={venue.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span>{venue.name.split(' ').map(w => w[0]).join('').toUpperCase()}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Left Column - Upcoming Events */}
          <div className="lg:col-span-2">
            <h2 className="text-3xl font-bold text-white mb-8">Upcoming Events at {venue.name}</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {mockEvents.map((event) => (
                <div key={event.id} className="bg-gray-800/50 rounded-2xl overflow-hidden hover:bg-gray-800/70 transition-colors">
                  {/* Event Image */}
                  <div className="relative h-48 bg-gradient-to-br from-purple-600 to-pink-600">
                    {event.freeEntry && (
                      <div className="absolute top-3 left-3 bg-yellow-500 text-black px-3 py-1 rounded-full text-sm font-bold flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        Free Entry Anytime
                      </div>
                    )}
                    
                    {/* Event Title Overlay */}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <h3 className="text-2xl font-bold text-white text-center px-4">
                        {event.title}
                      </h3>
                    </div>
                  </div>
                  
                  {/* Event Details */}
                  <div className="p-6">
                    <div className="flex items-center justify-between text-gray-300 text-sm mb-3">
                      <span>{new Date(event.date).toLocaleDateString()}</span>
                      <span>{event.time}</span>
                    </div>
                    <p className="text-gray-400 text-sm">{event.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column - Busyness Prediction */}
          <div className="lg:col-span-1">
            <h2 className="text-3xl font-bold text-white mb-8">Busyness prediction</h2>
            
            {/* Days of Week */}
            <div className="bg-gray-800/50 rounded-2xl p-6 mb-6">
              <div className="flex justify-between mb-6">
                {busynessData.map((day, index) => (
                  <button
                    key={day.day}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      index === 1 // Monday selected
                        ? 'bg-blue-500 text-white' 
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {day.day}
                  </button>
                ))}
              </div>
              
              {/* Busyness Chart */}
              <div className="relative h-48 bg-gray-900/50 rounded-xl p-4">
                <div className="h-full flex items-end justify-center">
                  {/* Simple curve representation */}
                  <div className="w-full h-32 bg-gradient-to-t from-blue-500/30 to-blue-400/60 rounded-lg relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-400/20 to-transparent rounded-lg">
                      <div className="h-full w-full bg-gradient-to-t from-blue-500/50 to-transparent rounded-lg"></div>
                    </div>
                  </div>
                </div>
                
                {/* Peak time indicator */}
                <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 text-center">
                  <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                    Peak: 10-11 PM
                  </div>
                </div>
              </div>
            </div>

            {/* Venue Details Card */}
            <div className="bg-gray-800/50 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Venue Details</h3>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <svg className="w-5 h-5 text-purple-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <circle cx={12} cy={8} r={3} />
                  </svg>
                  <div>
                    <p className="text-white font-medium">Address</p>
                    <p className="text-gray-400 text-sm">{venue.address}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <svg className="w-5 h-5 text-purple-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-white font-medium">Hours</p>
                    <p className="text-gray-400 text-sm">{venue.hours || 'Contact venue for hours'}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <svg className="w-5 h-5 text-purple-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <div>
                    <p className="text-white font-medium">Contact</p>
                    <p className="text-gray-400 text-sm">{venue.contact}</p>
                  </div>
                </div>

                {venue.rating && (
                  <div className="flex items-start space-x-3">
                    <svg className="w-5 h-5 text-purple-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                    <div>
                      <p className="text-white font-medium">Rating</p>
                      <p className="text-gray-400 text-sm">{venue.rating}/5</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 space-y-3">
                {venue.website && (
                  <a
                    href={venue.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 px-4 rounded-lg font-medium transition-colors text-center block"
                  >
                    Visit Website
                  </a>
                )}
                
                {venue.bookingUrl && (
                  <a
                    href={venue.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors text-center block"
                  >
                    Book Table
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
