'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  CalendarIcon, 
  MapPinIcon, 
  ClockIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  VideoCameraIcon
} from '@heroicons/react/24/outline'

interface Event {
  id: string
  title: string
  description: string
  location: string
  date: string
  time: string
  category: string
  streamCount: number
  attendees: number
  thumbnail: string
  isLive: boolean
  isFeatured: boolean
}



const categories = ['All', 'Celebration', 'Nature', 'Sports', 'Culture', 'Landmarks']

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [showFilters, setShowFilters] = useState(false)

  // Fetch events from Firebase API
  useEffect(() => {
    async function fetchEvents() {
      try {
        const response = await fetch('/api/events')
        if (response.ok) {
          const data = await response.json()
          setEvents(data.events || [])
        }
      } catch (error) {
        console.error('Error fetching events:', error)
        // Set empty array on error instead of keeping mock events
        setEvents([])
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesCategory = selectedCategory === 'All' || event.category === selectedCategory
    
    return matchesSearch && matchesCategory
  })

  const featuredEvents = filteredEvents.filter(event => event.isFeatured)
  const regularEvents = filteredEvents.filter(event => !event.isFeatured)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatAttendees = (count: number) => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`
    }
    return count.toString()
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Live Events</h1>
          <p className="text-lg text-gray-300">
            Discover and watch live events from around the world
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-gray-900 rounded-lg border border-gray-700 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-gray-600 rounded-lg leading-5 bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:placeholder-gray-300 focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
                placeholder="Search events, locations, or descriptions..."
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex items-center space-x-2">
            <FunnelIcon className="h-5 w-5 text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-600 rounded-lg px-4 py-3 bg-gray-800 text-white focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
          <span className="ml-3 text-gray-300">Loading events from Firebase...</span>
        </div>
      )}

      {/* Featured Events */}
      {!loading && featuredEvents.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-white mb-6">Featured Events</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      )}

      {/* All Events */}
      {!loading && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">
              {selectedCategory === 'All' ? 'All Events' : `${selectedCategory} Events`}
            </h2>
            <div className="text-sm text-gray-400">
              {filteredEvents.length} events found
            </div>
          </div>        {regularEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {regularEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-white">No events found</h3>
            <p className="mt-1 text-sm text-gray-400">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        )}
        </section>
      )}
      </div>
    </div>
  )
}

function EventCard({ event }: { event: Event }) {
  return (
    <Link href={`/event/${encodeURIComponent(event.id)}`} className="group">
      <div className="bg-gray-900 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow border border-gray-700">
        <div className="relative aspect-video bg-gray-200">
          {/* Event thumbnail placeholder */}
          <div className="w-full h-full bg-gradient-to-br from-purple-300 to-pink-400 flex items-center justify-center">
            <div className="text-white text-sm">Event Preview</div>
          </div>
          
          {/* Live indicator */}
          {event.isLive && (
            <div className="absolute top-3 left-3">
              <span className="live-indicator">LIVE</span>
            </div>
          )}
          
          {/* Featured badge */}
          {event.isFeatured && (
            <div className="absolute top-3 right-3">
              <span className="bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                FEATURED
              </span>
            </div>
          )}
          
          {/* Stream count */}
          <div className="absolute bottom-3 right-3 flex items-center space-x-1 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
            <VideoCameraIcon className="h-3 w-3" />
            <span>{event.streamCount} streams</span>
          </div>
        </div>
        
        <div className="p-4">
          <div className="mb-2">
            <span className="inline-block bg-purple-100 text-purple-600 text-xs font-semibold px-2 py-1 rounded-full">
              {event.category}
            </span>
          </div>
          
          <h3 className="font-semibold text-white group-hover:text-purple-400 transition-colors mb-2">
            {event.title}
          </h3>
          
          <p className="text-sm text-gray-300 mb-3 line-clamp-2">
            {event.description}
          </p>
          
          <div className="space-y-2 text-sm text-gray-400">
            <div className="flex items-center">
              <MapPinIcon className="h-4 w-4 mr-2" />
              {event.location}
            </div>
            
            <div className="flex items-center">
              <CalendarIcon className="h-4 w-4 mr-2" />
              {new Date(event.date).toLocaleDateString()}
            </div>
            
            <div className="flex items-center">
              <ClockIcon className="h-4 w-4 mr-2" />
              {event.time}
            </div>
          </div>
          
          <div className="mt-4 pt-3 border-t border-gray-700 flex items-center justify-between">
            <div className="text-sm text-gray-400">
              {formatAttendees(event.attendees)} interested
            </div>
            <div className="text-sm font-semibold text-purple-400">
              {event.isLive ? 'Watch Now' : 'View Details'}
            </div>
          </div>
        </div>
      </div>
    </Link>
  )

  function formatAttendees(count: number) {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`
    }
    return count.toString()
  }
}
