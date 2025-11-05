import { NextResponse } from 'next/server'
import { doc, getDoc } from 'firebase/firestore'
import { db, isFirebaseReady } from '@/lib/firebase'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await params

    if (!eventId) {
      return NextResponse.json(
        { error: 'Event ID is required' },
        { status: 400 }
      )
    }

    // Try to get the specific event from Firebase
    if (isFirebaseReady && db) {
      try {
        const eventDoc = await getDoc(doc(db, 'events', eventId))
        
        if (!eventDoc.exists()) {
          return NextResponse.json(
            { error: 'Event not found' },
            { status: 404 }
          )
        }

        const data = eventDoc.data()
        
        // Check if the event is approved
        if (!data.approved) {
          return NextResponse.json(
            { error: 'Event not found' },
            { status: 404 }
          )
        }

        const event = {
          id: eventDoc.id,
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

        console.log(`📅 Found event: ${event.title}`)
        
        return NextResponse.json({ event })
      } catch (firebaseError) {
        console.error('Firebase event fetch error:', firebaseError)
        return NextResponse.json(
          { error: 'Failed to fetch event from database' },
          { status: 500 }
        )
      }
    } else {
      // Firebase not configured
      console.log('📅 Firebase not configured')
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 503 }
      )
    }
  } catch (error) {
    console.error('Error in individual event API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
