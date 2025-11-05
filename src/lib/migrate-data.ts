import { venueService, eventService } from '../lib/database'

// Sample venues data to populate database
const sampleVenues = [
  {
    name: "The Anchor",
    type: "Bar",
    description: "A cozy neighborhood bar with craft cocktails and local beers",
    address: "123 Main Street, Seattle, WA",
    phone: "(206) 555-0123",
    website: "https://theanchor.com",
    rating: 4.5,
    reviewCount: 237,
    coordinates: { lat: 47.6062, lng: -122.3321 },
    photos: [
      "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=800",
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800",
      "https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=800"
    ],
    amenities: ["WiFi", "Outdoor Seating", "Live Music", "Pool Table"],
    hours: {
      "Monday": "4:00 PM - 12:00 AM",
      "Tuesday": "4:00 PM - 12:00 AM", 
      "Wednesday": "4:00 PM - 12:00 AM",
      "Thursday": "4:00 PM - 1:00 AM",
      "Friday": "4:00 PM - 2:00 AM",
      "Saturday": "2:00 PM - 2:00 AM",
      "Sunday": "2:00 PM - 12:00 AM"
    },
    capacity: 150,
    currentCapacity: 87,
    waitTime: 5,
    isOpen: true,
    coverCharge: 0
  },
  {
    name: "Rooftop Lounge",
    type: "Lounge",
    description: "Upscale rooftop lounge with city views and signature cocktails",
    address: "456 Sky Avenue, Seattle, WA",
    phone: "(206) 555-0456",
    website: "https://rooftoplounge.com",
    rating: 4.8,
    reviewCount: 189,
    coordinates: { lat: 47.6097, lng: -122.3331 },
    photos: [
      "https://images.unsplash.com/photo-1574484284002-952d92456975?w=800", 
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
      "https://images.unsplash.com/photo-1509824227185-9c5a01ceba0d?w=800"
    ],
    amenities: ["City Views", "Outdoor Seating", "Craft Cocktails", "Dress Code"],
    hours: {
      "Monday": "Closed",
      "Tuesday": "Closed",
      "Wednesday": "5:00 PM - 12:00 AM",
      "Thursday": "5:00 PM - 1:00 AM", 
      "Friday": "5:00 PM - 2:00 AM",
      "Saturday": "5:00 PM - 2:00 AM",
      "Sunday": "5:00 PM - 12:00 AM"
    },
    capacity: 200,
    currentCapacity: 142,
    waitTime: 15,
    isOpen: true,
    coverCharge: 20
  },
  {
    name: "The Sports Den",
    type: "Sports Bar",
    description: "Your neighborhood sports bar with big screens and cold beer",
    address: "789 Game Street, Seattle, WA", 
    phone: "(206) 555-0789",
    website: "https://sportsden.com",
    rating: 4.2,
    reviewCount: 324,
    coordinates: { lat: 47.6205, lng: -122.3493 },
    photos: [
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800",
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800",
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800"
    ],
    amenities: ["Multiple TVs", "Sports Packages", "Pool Tables", "Wings"],
    hours: {
      "Monday": "11:00 AM - 12:00 AM",
      "Tuesday": "11:00 AM - 12:00 AM",
      "Wednesday": "11:00 AM - 12:00 AM", 
      "Thursday": "11:00 AM - 1:00 AM",
      "Friday": "11:00 AM - 2:00 AM",
      "Saturday": "11:00 AM - 2:00 AM",
      "Sunday": "11:00 AM - 12:00 AM"
    },
    capacity: 180,
    currentCapacity: 94,
    waitTime: 0,
    isOpen: true,
    coverCharge: 0
  },
  {
    name: "Jazz Corner",
    type: "Music Venue",
    description: "Intimate jazz club featuring local and touring musicians",
    address: "321 Music Lane, Seattle, WA",
    phone: "(206) 555-0321", 
    website: "https://jazzcorner.com",
    rating: 4.7,
    reviewCount: 156,
    coordinates: { lat: 47.6144, lng: -122.3251 },
    photos: [
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800",
      "https://images.unsplash.com/photo-1594736797933-d0201ba2fe65?w=800",
      "https://images.unsplash.com/photo-1556148730-d3157c84fcb7?w=800"
    ],
    amenities: ["Live Music", "Intimate Setting", "Craft Cocktails", "No Talking During Sets"],
    hours: {
      "Monday": "Closed",
      "Tuesday": "Closed", 
      "Wednesday": "7:00 PM - 12:00 AM",
      "Thursday": "7:00 PM - 12:00 AM",
      "Friday": "7:00 PM - 1:00 AM",
      "Saturday": "7:00 PM - 1:00 AM",
      "Sunday": "7:00 PM - 11:00 PM"
    },
    capacity: 80,
    currentCapacity: 65,
    waitTime: 20,
    isOpen: true,
    coverCharge: 15
  }
]

// Sample events data
const sampleEvents = [
  {
    title: "Live Jazz Night",
    description: "An evening of smooth jazz with the Seattle Jazz Trio",
    venue: "Jazz Corner",
    venueId: "", // Will be filled when venues are created
    date: "2024-01-15",
    time: "8:00 PM",
    endTime: "11:00 PM",
    category: "Music",
    isLive: true,
    isFeatured: true,
    streamCount: 0,
    liveViewers: 47,
    totalViews: 156,
    attendees: 65,
    rating: 4.8,
    reviewCount: 23,
    organizer: "Seattle Jazz Collective",
    contact: "info@seattlejazz.com",
    website: "https://seattlejazz.com",
    ticketPrice: "$25",
    coordinates: { lat: 47.6144, lng: -122.3251 },
    photos: [
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800"
    ]
  },
  {
    title: "Trivia Night",
    description: "Weekly trivia competition with prizes and drink specials",
    venue: "The Anchor", 
    venueId: "", // Will be filled when venues are created
    date: "2024-01-16",
    time: "7:00 PM",
    endTime: "9:00 PM",
    category: "Entertainment",
    isLive: false,
    isFeatured: false,
    streamCount: 0,
    liveViewers: 0,
    totalViews: 89,
    attendees: 32,
    rating: 4.3,
    reviewCount: 15,
    organizer: "The Anchor",
    contact: "events@theanchor.com",
    ticketPrice: "Free",
    coordinates: { lat: 47.6062, lng: -122.3321 },
    photos: [
      "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=800"
    ]
  },
  {
    title: "Monday Night Football",
    description: "Watch the game on our big screens with food and drink specials",
    venue: "The Sports Den",
    venueId: "", // Will be filled when venues are created
    date: "2024-01-15",
    time: "6:00 PM", 
    endTime: "10:00 PM",
    category: "Sports",
    isLive: true,
    isFeatured: false,
    streamCount: 0,
    liveViewers: 94,
    totalViews: 234,
    attendees: 94,
    rating: 4.1,
    reviewCount: 67,
    organizer: "The Sports Den",
    contact: "watch@sportsden.com",
    ticketPrice: "Free",
    coordinates: { lat: 47.6205, lng: -122.3493 },
    photos: [
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800"
    ]
  },
  {
    title: "Rooftop Happy Hour",
    description: "Sunset views with half-price cocktails and appetizers",
    venue: "Rooftop Lounge",
    venueId: "", // Will be filled when venues are created
    date: "2024-01-15",
    time: "5:00 PM",
    endTime: "7:00 PM", 
    category: "Social",
    isLive: false,
    isFeatured: true,
    streamCount: 0,
    liveViewers: 0,
    totalViews: 178,
    attendees: 85,
    rating: 4.6,
    reviewCount: 34,
    organizer: "Rooftop Lounge",
    contact: "events@rooftoplounge.com",
    ticketPrice: "$10 Cover",
    coordinates: { lat: 47.6097, lng: -122.3331 },
    photos: [
      "https://images.unsplash.com/photo-1574484284002-952d92456975?w=800"
    ]
  }
]

// Migration function
export async function migrateData() {
  try {
    console.log('Starting data migration...')
    
    // Create venues first
    const venueIds: Record<string, string> = {}
    
    for (const venue of sampleVenues) {
      console.log(`Creating venue: ${venue.name}`)
      const venueId = await venueService.addVenue(venue)
      venueIds[venue.name] = venueId
      console.log(`✓ Created venue ${venue.name} with ID: ${venueId}`)
    }
    
    // Create events and link to venues
    for (const event of sampleEvents) {
      console.log(`Creating event: ${event.title}`)
      const eventWithVenueId = {
        ...event,
        venueId: venueIds[event.venue]
      }
      const eventId = await eventService.addEvent(eventWithVenueId)
      console.log(`✓ Created event ${event.title} with ID: ${eventId}`)
    }
    
    console.log('✅ Data migration completed successfully!')
    console.log('Venue IDs:', venueIds)
    
    return { success: true, venueIds }
    
  } catch (error) {
    console.error('❌ Data migration failed:', error)
    return { success: false, error }
  }
}

// Helper function to clear all data (use with caution!)
export async function clearAllData() {
  console.log('⚠️  This will delete all data in the database!')
  // Implementation would go here if needed for development
}
