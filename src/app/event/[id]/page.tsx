'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  CalendarIcon, 
  MapPinIcon, 
  ClockIcon,
  VideoCameraIcon,
  UserGroupIcon,
  ArrowLeftIcon,
  ShareIcon,
  HeartIcon,
  TagIcon,
  CurrencyDollarIcon,
  LinkIcon
} from '@heroicons/react/24/outline'

interface Event {
  id: string
  venueId?: string
  title: string
  description: string
  location: string
  date: string
  time: string
  category: string
  price?: string | { currency: string; min: number; max: number }
  ticketUrl?: string
  image?: string
  streamCount: number
  attendees: number
  thumbnail: string
  isLive: boolean
  isFeatured: boolean
  approved: boolean
  organizer?: string
  createdAt?: any
}

export default function EventPage() {
  const params = useParams()
  const router = useRouter()
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchEvent() {
      try {
        console.log('Fetching event with ID:', params.id)
        const response = await fetch(`/api/events/${params.id}`)
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Event not found')
          }
          throw new Error('Failed to fetch event')
        }
        const data = await response.json()
        console.log('Event data received:', data.event)
        
        // Validate that we have the required fields
        if (!data.event || !data.event.id) {
          throw new Error('Invalid event data received')
        }
        
        setEvent(data.event)
      } catch (error) {
        console.error('Error fetching event:', error)
        setError(error instanceof Error ? error.message : 'Event not found')
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchEvent()
    }
  }, [params.id])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  const formatPrice = (price: string | { currency: string; min: number; max: number } | undefined) => {
    if (!price) return 'Free'
    if (typeof price === 'string') return price
    if (typeof price === 'object') {
      if (price.min === 0 && price.max === 0) return 'Free'
      if (price.min === price.max) return `${price.currency} ${price.min}`
      return `${price.currency} ${price.min} - ${price.max}`
    }
    return 'Free'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading event...</div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Event Not Found</h1>
          <p className="text-gray-400 mb-6">The event you're looking for doesn't exist or has been removed.</p>
          <Link 
            href="/events" 
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-colors inline-flex items-center"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to Events
          </Link>
        </div>
      </div>
    )
  }

  try {
    return (
      <div className="min-h-screen bg-black">
        {/* Header */}
        <div className="sticky top-0 z-50 bg-black/95 backdrop-blur-sm border-b border-gray-800">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <button 
                onClick={() => router.back()}
                className="flex items-center text-gray-400 hover:text-white transition-colors"
              >
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                Back
              </button>
            
            <div className="flex items-center space-x-4">
              <button className="text-gray-400 hover:text-white transition-colors">
                <ShareIcon className="h-5 w-5" />
              </button>
              <button className="text-gray-400 hover:text-red-500 transition-colors">
                <HeartIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Event Info */}
          <div className="lg:col-span-2">
            {/* Event Image/Video */}
            <div className="relative aspect-video bg-gray-800 rounded-lg overflow-hidden mb-6">
              <div className="w-full h-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center">
                <div className="text-white text-lg">Event Preview</div>
              </div>
              
              {/* Live indicator */}
              {event.isLive && (
                <div className="absolute top-4 left-4">
                  <span className="bg-red-600 text-white text-sm font-bold px-3 py-1 rounded-full flex items-center">
                    <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
                    LIVE
                  </span>
                </div>
              )}
              
              {/* Featured badge */}
              {event.isFeatured && (
                <div className="absolute top-4 right-4">
                  <span className="bg-yellow-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                    FEATURED
                  </span>
                </div>
              )}
              
              {/* Stream count */}
              <div className="absolute bottom-4 right-4 flex items-center space-x-1 bg-black/70 text-white text-sm px-3 py-2 rounded-lg">
                <VideoCameraIcon className="h-4 w-4" />
                <span>{event.streamCount} streams</span>
              </div>
            </div>

            {/* Event Title and Category */}
            <div className="mb-6">
              <div className="flex items-center space-x-3 mb-3">
                <span className="inline-block bg-purple-100 text-purple-600 text-sm font-semibold px-3 py-1 rounded-full">
                  <TagIcon className="h-4 w-4 inline mr-1" />
                  {event.category || 'Event'}
                </span>
                {event.isFeatured && (
                  <span className="inline-block bg-yellow-100 text-yellow-600 text-sm font-semibold px-3 py-1 rounded-full">
                    Featured Event
                  </span>
                )}
              </div>
              
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
                {event.title || 'Untitled Event'}
              </h1>
              
              <p className="text-lg text-gray-300 leading-relaxed">
                {event.description || 'No description available.'}
              </p>
            </div>

            {/* Event Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-gray-900 p-4 rounded-lg text-center">
                <VideoCameraIcon className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{event.streamCount || 0}</div>
                <div className="text-sm text-gray-400">Live Streams</div>
              </div>
              
              <div className="bg-gray-900 p-4 rounded-lg text-center">
                <UserGroupIcon className="h-8 w-8 text-blue-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{(event.attendees || 0).toLocaleString()}</div>
                <div className="text-sm text-gray-400">Interested</div>
              </div>
              
              <div className="bg-gray-900 p-4 rounded-lg text-center">
                <CurrencyDollarIcon className="h-8 w-8 text-green-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{formatPrice(event.price)}</div>
                <div className="text-sm text-gray-400">Price</div>
              </div>
            </div>

            {/* Additional Event Details */}
            <div className="bg-gray-900 rounded-lg p-6">
              <h2 className="text-xl font-bold text-white mb-4">Event Details</h2>
              
              <div className="space-y-4">
                {event.organizer && (
                  <div className="flex items-start">
                    <UserGroupIcon className="h-5 w-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <div className="text-sm text-gray-400">Organized by</div>
                      <div className="text-white font-medium">{event.organizer}</div>
                    </div>
                  </div>
                )}
                
                <div className="flex items-start">
                  <TagIcon className="h-5 w-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                  <div>
                    <div className="text-sm text-gray-400">Category</div>
                    <div className="text-white font-medium">{event.category}</div>
                  </div>
                </div>
                
                {event.venueId && (
                  <div className="flex items-start">
                    <MapPinIcon className="h-5 w-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <div className="text-sm text-gray-400">Venue ID</div>
                      <div className="text-white font-medium">{event.venueId}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              
              {/* Event Info Card */}
              <div className="bg-gray-900 rounded-lg p-6">
                <h2 className="text-xl font-bold text-white mb-4">Event Information</h2>
                
                <div className="space-y-4">
                  <div className="flex items-start">
                    <CalendarIcon className="h-5 w-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <div className="text-sm text-gray-400">Date</div>
                      <div className="text-white font-medium">
                        {event.date ? formatDate(event.date) : 'Date TBA'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <ClockIcon className="h-5 w-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <div className="text-sm text-gray-400">Time</div>
                      <div className="text-white font-medium">
                        {event.time || 'Time TBA'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <MapPinIcon className="h-5 w-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <div className="text-sm text-gray-400">Location</div>
                      <div className="text-white font-medium">
                        {event.location || 'Location TBA'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <CurrencyDollarIcon className="h-5 w-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <div className="text-sm text-gray-400">Price</div>
                      <div className="text-white font-medium">
                        {formatPrice(event.price)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {event.ticketUrl && (
                  <a
                    href={event.ticketUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center"
                  >
                    <LinkIcon className="h-5 w-5 mr-2" />
                    Get Tickets
                  </a>
                )}
                
                <button className="w-full bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center">
                  <HeartIcon className="h-5 w-5 mr-2" />
                  Add to Favorites
                </button>
                
                <button className="w-full bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center">
                  <ShareIcon className="h-5 w-5 mr-2" />
                  Share Event
                </button>
              </div>

              {/* Related Events */}
              <div className="bg-gray-900 rounded-lg p-6">
                <h3 className="text-lg font-bold text-white mb-4">More in {event.category}</h3>
                <Link 
                  href={`/events?category=${event.category}`}
                  className="text-purple-400 hover:text-purple-300 text-sm font-medium"
                >
                  View all {event.category} events →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
  } catch (renderError) {
    console.error('Rendering error in EventPage:', renderError)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Something went wrong!</h1>
          <p className="text-gray-400 mb-6">We encountered an error while loading this page.</p>
          <div className="space-y-3">
            <button 
              onClick={() => window.location.reload()}
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-colors block w-full"
            >
              Try again
            </button>
            <Link 
              href="/events" 
              className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-lg transition-colors block w-full text-center"
            >
              Go back home
            </Link>
          </div>
        </div>
      </div>
    )
  }
}
