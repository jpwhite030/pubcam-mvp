import Link from 'next/link'
import { PlayIcon, EyeIcon } from '@heroicons/react/24/solid'
import VenueCarousel from '@/components/VenueCarousel'

// Mock data for live streams and events
const newVenues = [
  { name: 'Sports Bars', count: 34, icon: '🍺' },
  { name: 'Music Venues', count: 28, icon: '🎵' },
  { name: 'Restaurants', count: 42, icon: '🍽️' },
  { name: 'Nightclubs', count: 19, icon: '🕺' },
  { name: 'Coffee Shops', count: 25, icon: '☕' },
  { name: 'Breweries', count: 16, icon: '🍻' },
  { name: 'Rooftop Bars', count: 12, icon: '🌆' },
  { name: 'Wine Bars', count: 8, icon: '🍷' },
  { name: 'Gaming Lounges', count: 15, icon: '🎮' },
  { name: 'Art Galleries', count: 21, icon: '🎨' },
  { name: 'Comedy Clubs', count: 11, icon: '🎭' },
  { name: 'Dance Studios', count: 7, icon: '💃' }
]

const featuredStream = {
  id: '1',
  title: 'Times Square New Year\'s Eve',
  location: 'New York, NY',
  viewers: 45200,
  isLive: true,
  thumbnail: '/api/placeholder/400/300'
}

const upcomingEvents = [
  {
    id: '2',
    title: 'Live Music Night',
    location: 'The Blue Note, NYC',
    date: 'Oct 18, 2025',
    time: '8:00 PM',
    attendees: 156,
    category: 'Music',
    thumbnail: '/api/placeholder/300/200'
  },
  {
    id: '3',
    title: 'Trivia Championship',
    location: 'Murphy\'s Pub, Boston',
    date: 'Oct 19, 2025',
    time: '7:30 PM',
    attendees: 89,
    category: 'Games',
    thumbnail: '/api/placeholder/300/200'
  },
  {
    id: '4',
    title: 'Comedy Open Mic',
    location: 'The Laugh Track, LA',
    date: 'Oct 20, 2025',
    time: '9:00 PM',
    attendees: 124,
    category: 'Comedy',
    thumbnail: '/api/placeholder/300/200'
  }
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-800 text-white">
        <div className="px-6 py-12">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Your Window to the World
            </h1>
            <p className="text-xl md:text-2xl mb-8 opacity-90">
              Discover live camera feeds from iconic locations around the globe
            </p>
            <Link
              href="/explore"
              className="inline-flex items-center bg-white dark:bg-gray-100 text-purple-600 dark:text-purple-700 px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 dark:hover:bg-gray-200 transition-colors"
            >
              Start Exploring
              <PlayIcon className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Featured Stream */}
      <div className="px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 transition-colors">Featured Live Stream</h2>
          <Link href={`/live/${featuredStream.id}`} className="group">
            <div className="relative bg-black rounded-2xl overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-opacity-30 transition-all">
                    <PlayIcon className="w-8 h-8 text-white ml-1" />
                  </div>
                  <p className="text-white text-lg">Click to watch live</p>
                </div>
              </div>
              
              {/* Live indicator */}
              <div className="absolute top-4 left-4">
                <span className="bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full animate-pulse">
                  🔴 LIVE
                </span>
              </div>
              
              {/* Viewer count */}
              <div className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full flex items-center">
                <EyeIcon className="h-4 w-4 mr-1" />
                <span className="text-sm font-medium">{featuredStream.viewers.toLocaleString()}</span>
              </div>
              
              {/* Stream info overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-6">
                <h3 className="text-white text-xl font-bold mb-1">{featuredStream.title}</h3>
                <p className="text-gray-300">{featuredStream.location}</p>
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Upcoming Events Grid */}
      <div className="px-6 py-12 bg-gray-50 dark:bg-gray-800 transition-colors">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors">Upcoming Events</h2>
            <Link 
              href="/events"
              className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-semibold flex items-center transition-colors"
            >
              View All Events →
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {upcomingEvents.map((event) => (
              <Link key={event.id} href={`/events/${event.id}`} className="group">
                <div className="bg-white dark:bg-gray-700 rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all">
                  <div className="relative aspect-video bg-gray-200 dark:bg-gray-600">
                    {/* Event artwork image placeholder */}
                    <div className="w-full h-full bg-gradient-to-br from-purple-400 via-pink-400 to-red-400 flex items-center justify-center">
                      <div className="text-white text-center">
                        <div className="text-4xl mb-2">🎭</div>
                        <p className="text-sm font-medium">Event Artwork</p>
                      </div>
                    </div>
                    
                    <div className="absolute top-3 left-3">
                      <span className="bg-purple-600 text-white text-xs font-bold px-2 py-1 rounded">
                        {event.date}
                      </span>
                    </div>
                    
                    <div className="absolute top-3 right-3 bg-black bg-opacity-50 text-white px-2 py-1 rounded flex items-center">
                      <span className="text-xs">{event.attendees} attending</span>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="mb-2">
                      <span className="inline-block bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 text-xs font-semibold px-3 py-1 rounded-full transition-colors">
                        {event.category}
                      </span>
                    </div>
                    <h3 className="font-bold text-gray-900 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                      {event.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm transition-colors">{event.location}</p>
                    <p className="text-purple-600 dark:text-purple-400 text-sm font-medium mt-1">{event.time}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* New Venues Carousel */}
      <div className="px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center transition-colors">New Venues</h2>
          <VenueCarousel venues={newVenues} />
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gray-900 dark:bg-gray-950 text-white px-6 py-16 transition-colors">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Never Miss a Moment
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Get notifications for your favorite streams and events happening around the world
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-full font-semibold text-lg transition-colors"
          >
            Create Free Account
          </Link>
        </div>
      </div>
    </div>
  )
}
