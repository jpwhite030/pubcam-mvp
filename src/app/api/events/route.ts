import { NextResponse } from 'next/server'
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore'
import { db, isFirebaseReady } from '@/lib/firebase'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const eventId = searchParams.get('id')
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const featured = searchParams.get('featured') === 'true'
    const venueId = searchParams.get('venueId')
    const limit = parseInt(searchParams.get('limit') || '10')
    const page = parseInt(searchParams.get('page') || '1')

    let events: any[] = []

    // Try to get events from Firebase
    if (isFirebaseReady && db) {
      try {
        let eventsQuery
        
        if (eventId) {
          // Get all approved events (we'll filter by ID after)
          eventsQuery = query(
            collection(db, 'events'),
            where('approved', '==', true)
          )
        } else if (venueId) {
          // Get approved events for a specific venue
          eventsQuery = query(
            collection(db, 'events'),
            where('venueId', '==', venueId),
            where('approved', '==', true)
          )
        } else {
          // Get all approved events only
          eventsQuery = query(
            collection(db, 'events'),
            where('approved', '==', true)
          )
        }

        const eventsSnapshot = await getDocs(eventsQuery)
        
        eventsSnapshot.forEach((doc) => {
          const data = doc.data()
          
          const normalizedEvent = {
            id: doc.id,
            venueId: data.venueId || '',
            title: data.title || data.name || 'Event',
            description: data.description || '',
            location: data.location || data.venue || '',
            date: data.date || '',
            time: data.time || '',
            category: data.category || data.type || 'event',
            price: data.price || '',
            ticketUrl: data.ticketUrl || data.tickets || data.bookingUrl || '',
            image: data.image || data.img || '/api/placeholder/400/250',
            streamCount: data.streamCount || 0,
            attendees: data.attendees || 0,
            thumbnail: data.thumbnail || data.image || '/api/placeholder/400/250',
            isLive: data.isLive || false,
            isFeatured: data.isFeatured || false,
            approved: data.approved || false,
            organizer: data.organizer || '',
            createdAt: data.createdAt || null
          }
          
          events.push(normalizedEvent)
        })

        // Sort events by date after fetching (client-side sorting)
        events.sort((a, b) => {
          if (!a.date && !b.date) return 0
          if (!a.date) return 1
          if (!b.date) return -1
          return new Date(a.date).getTime() - new Date(b.date).getTime()
        })

        console.log(`📅 Loaded ${events.length} events from Firebase`)
      } catch (firebaseError) {
        console.error('Firebase events error:', firebaseError)
        // Return empty array instead of mock data
        events = []
      }
    } else {
      // Return empty array instead of mock data when Firebase not configured
      console.log('📅 Firebase not configured, returning empty events array')
      events = []
    }

    let filteredEvents = [...events]

    // Filter by category
    if (category && category !== 'all') {
      filteredEvents = filteredEvents.filter(event => 
        event.category.toLowerCase() === category.toLowerCase()
      )
    }

    // Filter by featured
    if (featured) {
      filteredEvents = filteredEvents.filter(event => event.isFeatured)
    }

    // Filter by search query
    if (search) {
      const searchLower = search.toLowerCase()
      filteredEvents = filteredEvents.filter(event =>
        event.title.toLowerCase().includes(searchLower) ||
        event.location.toLowerCase().includes(searchLower) ||
        event.description.toLowerCase().includes(searchLower)
      )
    }

    // Pagination
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedEvents = filteredEvents.slice(startIndex, endIndex)

    return NextResponse.json({
      events: paginatedEvents,
      pagination: {
        current: page,
        total: Math.ceil(filteredEvents.length / limit),
        hasNext: endIndex < filteredEvents.length,
        hasPrev: page > 1
      },
      total: filteredEvents.length
    })
  } catch (error) {
    console.error('Error in events API:', error)
    return NextResponse.json(
      { error: 'Failed to fetch events' },
      { status: 500 }
    )
  }
}
