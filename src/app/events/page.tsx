'use client'

import { useState } from 'react'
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

const mockEvents: Event[] = [
  {
    id: '1',
    title: 'New Year\'s Eve Celebration - Times Square',
    description: 'Join millions watching the iconic ball drop in Times Square. Multiple camera angles available.',
    location: 'New York, NY',
    date: '2024-12-31',
    time: '20:00',
    category: 'Celebration',
    streamCount: 25,
    attendees: 150000,
    thumbnail: '/api/placeholder/400/250',
    isLive: false,
    isFeatured: true
  },
  {
    id: '2',
    title: 'Cherry Blossom Festival',
    description: 'Experience the beautiful cherry blossoms in full bloom around the Tidal Basin.',
    location: 'Washington, DC',
    date: '2024-04-15',
    time: '08:00',
    category: 'Nature',
    streamCount: 12,
    attendees: 85000,
    thumbnail: '/api/placeholder/400/250',
    isLive: false,
    isFeatured: true
  },
  {
    id: '3',
    title: 'Live: Golden Gate Bridge Morning',
    description: 'Watch the sunrise over the iconic Golden Gate Bridge with live traffic updates.',
    location: 'San Francisco, CA',
    date: '2024-01-15',
    time: '06:30',
    category: 'Landmarks',
    streamCount: 8,
    attendees: 45000,
    thumbnail: '/api/placeholder/400/250',
    isLive: true,
    isFeatured: false
  },
  {
    id: '4',
    title: 'Marathon Coverage - Boston',
    description: 'Complete coverage of the Boston Marathon with cameras at key points along the route.',
    location: 'Boston, MA',
    date: '2024-04-21',
    time: '09:00',
    category: 'Sports',
    streamCount: 18,
    attendees: 125000,
    thumbnail: '/api/placeholder/400/250',
    isLive: false,
    isFeatured: true
  },
  {
    id: '5',
    title: 'Northern Lights Watch',
    description: 'Live aurora borealis viewing from multiple locations in Alaska.',
    location: 'Fairbanks, AK',
    date: '2024-02-14',
    time: '22:00',
    category: 'Nature',
    streamCount: 6,
    attendees: 32000,
    thumbnail: '/api/placeholder/400/250',
    isLive: false,
    isFeatured: false
  },
  {
    id: '6',
    title: 'Street Art Festival',
    description: 'Live coverage of artists creating murals throughout downtown Miami.',
    location: 'Miami, FL',
    date: '2024-03-10',
    time: '10:00',
    category: 'Culture',
    streamCount: 10,
    attendees: 67000,
    thumbnail: '/api/placeholder/400/250',
    isLive: false,
    isFeatured: false
  }
]

const categories = ['All', 'Celebration', 'Nature', 'Sports', 'Culture', 'Landmarks']

export default function EventsPage() {
  const [events] = useState<Event[]>(mockEvents)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [showFilters, setShowFilters] = useState(false)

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
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Live Events</h1>
        <p className="text-lg text-gray-600">
          Discover and watch live events from around the world
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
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
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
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
              className="border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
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

      {/* Featured Events */}
      {featuredEvents.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Events</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      )}

      {/* All Events */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {selectedCategory === 'All' ? 'All Events' : `${selectedCategory} Events`}
          </h2>
          <div className="text-sm text-gray-500">
            {filteredEvents.length} events found
          </div>
        </div>

        {regularEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {regularEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No events found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

function EventCard({ event }: { event: Event }) {
  return (
    <Link href={`/events/${event.id}`} className="group">
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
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
          
          <h3 className="font-semibold text-gray-900 group-hover:text-purple-600 transition-colors mb-2">
            {event.title}
          </h3>
          
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {event.description}
          </p>
          
          <div className="space-y-2 text-sm text-gray-500">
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
          
          <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-500">
              {formatAttendees(event.attendees)} interested
            </div>
            <div className="text-sm font-semibold text-purple-600">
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
