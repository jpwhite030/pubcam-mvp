import { NextResponse } from 'next/server'
import { collection, getDocs } from 'firebase/firestore'
import { db, isFirebaseReady } from '@/lib/firebase'

export async function GET() {
  try {
    if (!isFirebaseReady || !db) {
      return NextResponse.json(
        { error: 'Firebase not ready' },
        { status: 500 }
      )
    }

    const venuesSnapshot = await getDocs(collection(db, 'venues'))
    const venues: any[] = []
    
    venuesSnapshot.forEach((doc) => {
      const data = doc.data()
      
      // Extract coordinates from nested structure
      const coordinates = data.coordinates || {}
      
      // Normalize venue data to handle inconsistent field names
      const normalizedVenue = {
        id: doc.id,
        name: data.name || data.Name || data['name '] || 'Unknown Venue',
        description: data.description || data['description '] || '',
        address: data.address || data.Address || data[' address'] || data['address '] || '',
        contact: data.contact || data[' contact'] || data['contact '] || '',
        email: data.email || '',
        hours: data.hours || '',
        img: data.img || data.Img || data.image || data['image '] || data['img '] || '',
        website: data.website || data.Website || data.url || '',
        bookTable: data.book_table || data.bookTable || data['book table'] || '',
        bookingUrl: data.bookingUrl || data.booking_url || data.bookTable || data.book_table || '',
        coordinates: data.coordinates || null,
        // Extract lat/lng - prioritize direct fields first (your current Firebase structure)
        // Convert strings to numbers since Firebase stores them as strings
        latitude: parseFloat(data.lat || data.latitude || coordinates.lat || coordinates.latitude || '0') || null,
        longitude: parseFloat(data.lng || data.longitude || coordinates.lng || coordinates.longitude || '0') || null,
        // Legacy support - use same priority
        lat: parseFloat(data.lat || data.latitude || coordinates.lat || coordinates.latitude || '0') || null,
        lng: parseFloat(data.lng || data.longitude || coordinates.lng || coordinates.longitude || '0') || null,
        createdAt: data.createdAt || data.createdAT || data['created at'] || data[' createdAt'] || null,
        userId: data.userId || '',
        // Additional computed fields - prioritize Firebase type field, fallback to name-based detection
        type: data.type || getVenueType(data.name || data.Name || ''),
        rating: Math.floor(Math.random() * 2) + 4, // Random rating 4-5 for demo
        tags: generateTags(data.name || data.Name || '', data.description || ''),
        priceRange: getPriceRange(data.name || data.Name || ''),
        features: getFeatures(data.description || '')
      }
      
      venues.push(normalizedVenue)
    })

    return NextResponse.json(venues)
  } catch (error) {
    console.error('Error fetching venues:', error)
    return NextResponse.json(
      { error: 'Failed to fetch venues' },
      { status: 500 }
    )
  }
}

function getVenueType(name: string): string {
  const lowerName = name.toLowerCase()
  if (lowerName.includes('hotel')) return 'Hotel'
  if (lowerName.includes('bar') || lowerName.includes('pub')) return 'Bar'
  if (lowerName.includes('restaurant') || lowerName.includes('eatery')) return 'Restaurant'
  if (lowerName.includes('cafe') || lowerName.includes('coffee')) return 'Cafe'
  if (lowerName.includes('servo') || lowerName.includes('service')) return 'Service Station'
  if (lowerName.includes('club')) return 'Club'
  return 'Venue'
}

function generateTags(name: string, description: string): string[] {
  const text = `${name} ${description}`.toLowerCase()
  const tags = []
  
  if (text.includes('cocktail') || text.includes('bar')) tags.push('Cocktails')
  if (text.includes('beer') || text.includes('pub')) tags.push('Beer')
  if (text.includes('wine')) tags.push('Wine')
  if (text.includes('food') || text.includes('dining') || text.includes('restaurant')) tags.push('Food')
  if (text.includes('music') || text.includes('dj') || text.includes('live')) tags.push('Live Music')
  if (text.includes('dance') || text.includes('club')) tags.push('Dancing')
  if (text.includes('outdoor') || text.includes('terrace') || text.includes('garden')) tags.push('Outdoor')
  if (text.includes('coffee') || text.includes('cafe')) tags.push('Coffee')
  if (text.includes('brunch') || text.includes('breakfast')) tags.push('Brunch')
  if (text.includes('late') || text.includes('night')) tags.push('Late Night')
  if (text.includes('tequila') || text.includes('mexican')) tags.push('Mexican')
  if (text.includes('whiskey') || text.includes('whisky')) tags.push('Whiskey')
  
  return tags.length > 0 ? tags : ['Entertainment']
}

function getPriceRange(name: string): string {
  const lowerName = name.toLowerCase()
  if (lowerName.includes('hotel') || lowerName.includes('fine')) return '$$$'
  if (lowerName.includes('bar') || lowerName.includes('pub')) return '$$'
  if (lowerName.includes('cafe') || lowerName.includes('coffee')) return '$'
  return '$$'
}

function getFeatures(description: string): string[] {
  const text = description.toLowerCase()
  const features = []
  
  if (text.includes('wifi') || text.includes('internet')) features.push('Free WiFi')
  if (text.includes('parking')) features.push('Parking Available')
  if (text.includes('outdoor') || text.includes('terrace')) features.push('Outdoor Seating')
  if (text.includes('live music') || text.includes('dj')) features.push('Live Entertainment')
  if (text.includes('group') || text.includes('party')) features.push('Group Bookings')
  if (text.includes('takeaway') || text.includes('delivery')) features.push('Takeaway')
  if (text.includes('wheelchair') || text.includes('accessible')) features.push('Wheelchair Accessible')
  if (text.includes('kids') || text.includes('family')) features.push('Family Friendly')
  if (text.includes('bottomless')) features.push('Bottomless Brunch')
  if (text.includes('cocktail')) features.push('Craft Cocktails')
  
  return features
}
