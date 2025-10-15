'use client'

import Link from 'next/link'
import { CalendarIcon, MapPinIcon, ClockIcon } from '@heroicons/react/24/outline'

const upcomingEvents = [
  {
    id: '1',
    title: 'New Year\'s Eve - Times Square',
    location: 'New York, NY',
    date: '2024-12-31',
    time: '23:00',
    streamCount: 15,
    thumbnail: '/api/placeholder/300/200'
  },
  {
    id: '2',
    title: 'Cherry Blossom Festival',
    location: 'Washington, DC',
    date: '2024-04-15',
    time: '10:00',
    streamCount: 8,
    thumbnail: '/api/placeholder/300/200'
  },
  {
    id: '3',
    title: 'Marathon Coverage',
    location: 'Boston, MA',
    date: '2024-04-21',
    time: '09:00',
    streamCount: 12,
    thumbnail: '/api/placeholder/300/200'
  }
]

export default function FeaturedEvents() {
  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Upcoming Events</h2>
        <Link 
          href="/events"
          className="text-purple-600 hover:text-purple-700 font-semibold"
        >
          View All Events →
        </Link>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {upcomingEvents.map((event) => (
          <Link 
            key={event.id}
            href={`/events/${event.id}`}
            className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
          >
            <div className="aspect-video bg-gradient-to-br from-blue-300 to-purple-400 flex items-center justify-center">
              <div className="text-white text-sm">Event Preview</div>
            </div>
            
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 mb-2">{event.title}</h3>
              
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
              
              <div className="mt-4 pt-3 border-t border-gray-200">
                <div className="text-sm text-purple-600 font-semibold">
                  {event.streamCount} live streams available
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
