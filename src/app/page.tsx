'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { PlayIcon, EyeIcon } from '@heroicons/react/24/solid'
import { useOnboarding } from '@/contexts/OnboardingContext'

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

interface Venue {
  id: string
  name: string
  description: string
  address: string
  contact: string
  email: string
  hours: string
  img: string
  type: string
  rating: number
  tags: string[]
  priceRange: string
  features: string[]
}

const featuredStream = {
  id: '1',
  title: 'Times Square New Year\'s Eve',
  location: 'New York, NY',
  viewers: 45200,
  isLive: true,
  thumbnail: '/api/placeholder/400/300'
}

export default function HomePage() {
  const { setCurrentPage } = useOnboarding()
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([])
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setCurrentPage('home')
  }, [setCurrentPage])

  // Fetch events and venues data
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        
        // Fetch events
        const eventsResponse = await fetch('/api/events')
        if (eventsResponse.ok) {
          const eventsData = await eventsResponse.json()
          const events = eventsData.events || []
          
          // Sort events by date (closest first) and take only 3
          const sortedEvents = events
            .filter((event: Event) => event.date) // Only events with dates
            .sort((a: Event, b: Event) => {
              const dateA = new Date(a.date).getTime()
              const dateB = new Date(b.date).getTime()
              const now = Date.now()
              
              // Events in the future get priority, then sort by closest date
              const futureA = dateA >= now
              const futureB = dateB >= now
              
              if (futureA && !futureB) return -1
              if (!futureA && futureB) return 1
              if (futureA && futureB) return dateA - dateB
              return dateB - dateA // Past events sorted by most recent
            })
            .slice(0, 3)
          
          setUpcomingEvents(sortedEvents)
        }
        
        // Fetch venues
        const venuesResponse = await fetch('/api/venues')
        if (venuesResponse.ok) {
          const venuesData = await venuesResponse.json()
          setVenues(venuesData || [])
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-black text-white">
        <div className="px-6 py-12">
          <div className="max-w-4xl mx-auto text-center">
            <div className="mb-6">
              <img 
                src="/logo.jpg"
                alt="PubCam Logo"
                className="mx-auto h-24 md:h-32 w-auto animate-pulse border-2 border-purple-400/60 rounded-lg shadow-md shadow-purple-400/30"
              />
            </div>
            <p className="text-xl md:text-2xl mb-8 opacity-90">
              See the scene, beat the crowd
            </p>
            <Link
              href="/explore"
              className="inline-flex items-center bg-purple-600 text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-purple-700 transition-colors"
            >
              Start Exploring
              <PlayIcon className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Featured Stream */}
      <div className="px-6 py-12" data-onboarding="video-section">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 transition-colors">Featured Venue</h2>
          <Link href="/venues" className="group">
            <div className="relative bg-black rounded-2xl overflow-hidden">
              <div className="aspect-[3/5] md:aspect-video relative max-h-96">
                <img 
                  src="/featured-stream.jpg"
                  alt="Featured Live Stream"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center group-hover:bg-opacity-20 transition-all">
                  <div className="text-center">
                    <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-opacity-30 transition-all">
                      <PlayIcon className="w-8 h-8 text-white ml-1" />
                    </div>
                    <p className="text-white text-lg">Click to watch live</p>
                  </div>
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
      <div className="px-6 py-12 bg-gray-50 dark:bg-gray-800 transition-colors" data-onboarding="events-carousel">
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
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-700 rounded-xl shadow-md overflow-hidden animate-pulse">
                  <div className="aspect-video bg-gray-200 dark:bg-gray-600"></div>
                  <div className="p-6">
                    <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded mb-2"></div>
                    <div className="h-6 bg-gray-200 dark:bg-gray-600 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : upcomingEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {upcomingEvents.map((event) => (
                <Link key={event.id} href={`/event/${encodeURIComponent(event.id)}`} className="group">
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
                          {event.date || 'TBD'}
                        </span>
                      </div>
                      
                      <div className="absolute top-3 right-3 bg-black bg-opacity-50 text-white px-2 py-1 rounded flex items-center">
                        <span className="text-xs">{event.attendees || 0} attending</span>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <div className="mb-2">
                        <span className="inline-block bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 text-xs font-semibold px-3 py-1 rounded-full transition-colors">
                          {event.category || 'Event'}
                        </span>
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                        {event.title || 'Untitled Event'}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 text-sm transition-colors">{event.location || 'Location TBD'}</p>
                      <p className="text-purple-600 dark:text-purple-400 text-sm font-medium mt-1">{event.time || 'Time TBD'}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 text-lg mb-4">📅</div>
              <p className="text-gray-500 dark:text-gray-400">No upcoming events at the moment.</p>
              <Link 
                href="/events"
                className="text-purple-600 hover:text-purple-700 font-medium mt-2 inline-block"
              >
                Check back later →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Latest Venues */}
      <div className="px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors">Latest Venues</h2>
            <Link 
              href="/venues"
              className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-semibold flex items-center transition-colors"
            >
              View All Venues →
            </Link>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-700 rounded-xl shadow-md overflow-hidden animate-pulse">
                  <div className="aspect-video bg-gray-200 dark:bg-gray-600"></div>
                  <div className="p-6">
                    <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded mb-2"></div>
                    <div className="h-6 bg-gray-200 dark:bg-gray-600 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : venues.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {venues.slice(0, 3).map((venue) => (
                <Link key={venue.id} href={`/venues/${venue.id}`} className="group">
                  <div className="bg-white dark:bg-gray-700 rounded-xl shadow-md overflow-hidden hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                    <div className="relative aspect-video bg-gray-200 dark:bg-gray-600">
                      {venue.img ? (
                        <img 
                          src={venue.img} 
                          alt={venue.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 flex items-center justify-center">
                          <div className="text-white text-center">
                            <div className="text-4xl mb-2">🏢</div>
                            <p className="text-sm font-medium">Venue Image</p>
                          </div>
                        </div>
                      )}
                      
                      <div className="absolute top-3 left-3">
                        <span className="bg-purple-600 text-white text-xs font-bold px-2 py-1 rounded">
                          {venue.type}
                        </span>
                      </div>
                      
                      <div className="absolute top-3 right-3 bg-black bg-opacity-50 text-white px-2 py-1 rounded">
                        <span className="text-xs">★ {venue.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <div className="mb-2">
                        <span className="inline-block bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 text-xs font-semibold px-3 py-1 rounded-full transition-colors">
                          {venue.priceRange}
                        </span>
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                        {venue.name}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 text-sm transition-colors line-clamp-2">
                        {venue.description}
                      </p>
                      <p className="text-gray-500 dark:text-gray-400 text-xs mt-2">{venue.address}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 text-lg mb-4">🏢</div>
              <p className="text-gray-500 dark:text-gray-400">No venues available at the moment.</p>
              <Link 
                href="/venues"
                className="text-purple-600 hover:text-purple-700 font-medium mt-2 inline-block"
              >
                Check back later →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Beta Signup Section */}
      <div className="bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800 text-white px-6 py-20 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-20 h-20 border border-white rounded-full"></div>
          <div className="absolute top-32 right-20 w-16 h-16 border border-white rounded-full"></div>
          <div className="absolute bottom-20 left-1/4 w-12 h-12 border border-white rounded-full"></div>
          <div className="absolute bottom-32 right-1/3 w-24 h-24 border border-white rounded-full"></div>
        </div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-6 py-3 mb-8">
            <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-transparent bg-clip-text font-bold text-sm mr-2">
              ✨ BETA ACCESS
            </span>
            <span className="text-white/90 text-sm">Limited spots available</span>
          </div>
          
          <h2 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white via-purple-100 to-pink-100 text-transparent bg-clip-text">
            Join the Future of<br />Venue Discovery
          </h2>
          
          <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-3xl mx-auto leading-relaxed">
            Be among the first to experience our revolutionary platform. Get early access to exclusive features, 
            premium venues, and shape the future of nightlife discovery.
          </p>
          
          {/* Beta Features */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6">
              <div className="text-3xl mb-4">🎯</div>
              <h3 className="text-lg font-semibold mb-2">Early Access</h3>
              <p className="text-white/80 text-sm">Get exclusive access to new features before anyone else</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6">
              <div className="text-3xl mb-4">💎</div>
              <h3 className="text-lg font-semibold mb-2">Premium Features</h3>
              <p className="text-white/80 text-sm">Free access to premium venue insights and analytics</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6">
              <div className="text-3xl mb-4">🚀</div>
              <h3 className="text-lg font-semibold mb-2">Shape the Future</h3>
              <p className="text-white/80 text-sm">Your feedback directly influences our development</p>
            </div>
          </div>
          
          {/* Email Signup Form */}
          <div className="max-w-lg mx-auto">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8">
              <form className="space-y-4">
                <div>
                  <input
                    type="email"
                    placeholder="Enter your email address"
                    className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 transition-all"
                    required
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Your name (optional)"
                    className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black font-bold py-4 px-8 rounded-xl transition-all transform hover:scale-105 hover:shadow-xl"
                >
                  🎉 Claim Your Beta Spot
                </button>
              </form>
              
              <p className="text-white/60 text-xs mt-4 leading-relaxed">
                By signing up, you agree to receive updates about our beta program. 
                No spam, unsubscribe anytime. 🤝
              </p>
            </div>
          </div>
          
          {/* Social Proof */}
          <div className="mt-12 flex flex-wrap justify-center items-center gap-8 text-white/60">
            <div className="flex items-center space-x-2">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full border-2 border-white"></div>
                <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full border-2 border-white"></div>
                <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-400 rounded-full border-2 border-white"></div>
              </div>
              <span className="text-sm">500+ early adopters</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-yellow-400">⭐⭐⭐⭐⭐</span>
              <span className="text-sm">Rated 5/5 by beta users</span>
            </div>
          </div>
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
