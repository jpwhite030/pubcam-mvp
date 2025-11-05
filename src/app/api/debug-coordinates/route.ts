import { NextResponse } from 'next/server'
import { collection, getDocs } from 'firebase/firestore'
import { db, isFirebaseReady } from '@/lib/firebase'

export async function GET() {
  try {
    if (!isFirebaseReady || !db) {
      return NextResponse.json({ error: 'Firebase not ready' }, { status: 500 })
    }

    const venuesSnapshot = await getDocs(collection(db, 'venues'))
    const venueCoordinates: any[] = []
    
    venuesSnapshot.forEach((doc) => {
      const data = doc.data()
      const coordinates = data.coordinates || {}
      
      venueCoordinates.push({
        id: doc.id,
        name: data.name || data.Name || 'Unknown',
        rawCoordinates: data.coordinates,
        extractedLat: coordinates.latitude || coordinates.lat || data.latitude || data.lat,
        extractedLng: coordinates.longitude || coordinates.lng || data.longitude || data.lng,
        address: data.address || data.Address || 'No address'
      })
    })

    return NextResponse.json({
      message: 'Venue coordinates debug info',
      count: venueCoordinates.length,
      venues: venueCoordinates
    })
  } catch (error) {
    console.error('Error fetching venue coordinates:', error)
    return NextResponse.json({ error: 'Failed to fetch coordinates' }, { status: 500 })
  }
}
