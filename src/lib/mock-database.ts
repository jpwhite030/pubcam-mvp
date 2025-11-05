import { Venue } from './database'

// Mock data for when Firebase is not available
const mockVenues: Venue[] = [
  {
    id: '1',
    name: 'The Rooftop Bar',
    type: 'Bar',
    description: 'Stylish rooftop bar with city views and craft cocktails',
    address: '123 Main St, Downtown',
    phone: '(555) 123-4567',
    rating: 4.5,
    reviewCount: 127,
    coordinates: { lat: 40.7128, lng: -74.0060 },
    photos: ['https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=300&fit=crop'],
    amenities: ['WiFi', 'Live Music', 'Outdoor Seating', 'Full Bar'],
    hours: { 
      'Monday': '5PM-12AM', 
      'Tuesday': '5PM-12AM',
      'Wednesday': '5PM-12AM',
      'Thursday': '5PM-1AM',
      'Friday': '5PM-2AM',
      'Saturday': '5PM-2AM',
      'Sunday': '4PM-11PM'
    },
    isOpen: true,
    coverCharge: 15,
  },
  {
    id: '2', 
    name: 'Craft Coffee House',
    type: 'Cafe',
    description: 'Artisan coffee, fresh pastries, and cozy atmosphere for work or relaxation',
    address: '456 Oak Ave, Midtown',
    phone: '(555) 987-6543',
    rating: 4.2,
    reviewCount: 89,
    coordinates: { lat: 40.7580, lng: -73.9855 },
    photos: ['https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop'],
    amenities: ['WiFi', 'Study Space', 'Takeout', 'Outdoor Seating'],
    hours: { 
      'Monday': '6AM-8PM', 
      'Tuesday': '6AM-8PM',
      'Wednesday': '6AM-8PM',
      'Thursday': '6AM-8PM',
      'Friday': '6AM-9PM',
      'Saturday': '7AM-9PM',
      'Sunday': '7AM-7PM'
    },
    isOpen: true,
  },
  {
    id: '3',
    name: 'Night Club Pulse',
    type: 'Nightclub',
    description: 'High-energy nightclub with top DJs, dance floor, and VIP experience',
    address: '789 Party Blvd, Entertainment District',
    phone: '(555) 456-7890',
    rating: 4.0,
    reviewCount: 203,
    coordinates: { lat: 40.7505, lng: -73.9934 },
    photos: ['https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=400&h=300&fit=crop'],
    amenities: ['Dance Floor', 'VIP Section', 'Full Bar', 'Coat Check'],
    hours: { 
      'Thursday': '9PM-3AM',
      'Friday': '9PM-4AM', 
      'Saturday': '9PM-4AM',
      'Sunday': 'Closed'
    },
    isOpen: false,
    coverCharge: 25,
  },
  {
    id: '4',
    name: 'Brewhouse & Grill',
    type: 'Restaurant',
    description: 'Local brewery with house-made beers and American comfort food',
    address: '321 Brewery Lane, Historic District',
    phone: '(555) 654-3210',
    rating: 4.3,
    reviewCount: 156,
    coordinates: { lat: 40.7255, lng: -74.0035 },
    photos: ['https://images.unsplash.com/photo-1533900298318-6b8da08a523e?w=400&h=300&fit=crop'],
    amenities: ['Full Bar', 'Outdoor Seating', 'Live Music', 'Private Events'],
    hours: { 
      'Monday': '11AM-10PM',
      'Tuesday': '11AM-10PM',
      'Wednesday': '11AM-10PM',
      'Thursday': '11AM-11PM',
      'Friday': '11AM-12AM',
      'Saturday': '10AM-12AM',
      'Sunday': '10AM-9PM'
    },
    isOpen: true,
  },
  {
    id: '5',
    name: 'Jazz Corner',
    type: 'Music Venue',
    description: 'Intimate jazz club featuring live performances and classic cocktails',
    address: '567 Music Row, Arts Quarter',
    phone: '(555) 789-0123',
    rating: 4.7,
    reviewCount: 94,
    coordinates: { lat: 40.7400, lng: -73.9900 },
    photos: ['https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop'],
    amenities: ['Live Music', 'Full Bar', 'Reserved Seating', 'Dinner Service'],
    hours: { 
      'Tuesday': '7PM-12AM',
      'Wednesday': '7PM-12AM',
      'Thursday': '7PM-1AM',
      'Friday': '7PM-2AM',
      'Saturday': '7PM-2AM',
      'Sunday': 'Closed'
    },
    isOpen: true,
    coverCharge: 20,
  },
  {
    id: '6',
    name: 'Sports Central',
    type: 'Sports Bar',
    description: 'Ultimate sports viewing experience with multiple screens and game day specials',
    address: '890 Stadium Way, Sports District',
    phone: '(555) 321-9876',
    rating: 3.9,
    reviewCount: 178,
    coordinates: { lat: 40.7200, lng: -74.0100 },
    photos: ['https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop'],
    amenities: ['Multiple TVs', 'Pool Tables', 'Full Bar', 'Game Day Specials'],
    hours: { 
      'Monday': '11AM-11PM',
      'Tuesday': '11AM-11PM',
      'Wednesday': '11AM-11PM',
      'Thursday': '11AM-12AM',
      'Friday': '11AM-1AM',
      'Saturday': '10AM-1AM',
      'Sunday': '10AM-10PM'
    },
    isOpen: true,
  }
]

export const mockVenueService = {
  async getVenues(): Promise<Venue[]> {
    console.log('[MOCK DATABASE] Returning', mockVenues.length, 'mock venues')
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500))
    return mockVenues
  },

  async getVenue(id: string): Promise<Venue | null> {
    const venue = mockVenues.find(v => v.id === id)
    return venue || null
  }
}
