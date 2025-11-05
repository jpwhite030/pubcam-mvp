import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  onSnapshot,
  serverTimestamp,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore'
import { getFirebaseDb, isFirebaseReady, db } from './firebase'

// Types for our database collections
export interface Venue {
  id?: string
  name: string
  type: string
  description: string
  address: string
  phone: string
  website?: string
  bookingUrl?: string
  bookTable?: string
  rating: number
  reviewCount: number
  coordinates: {
    lat: number
    lng: number
  }
  photos: string[]
  amenities: string[]
  hours: Record<string, string>
  capacity?: number
  currentCapacity?: number
  waitTime?: number
  isOpen: boolean
  coverCharge?: number
  features?: any[]
  upcomingEvents?: any[]
  events?: Event[]
  createdAt?: string
  updatedAt?: string
}

export interface Event {
  id?: string
  title: string
  description: string
  venue: string
  venueId: string
  date: string
  time: string
  endTime?: string
  category: string
  isLive: boolean
  isFeatured: boolean
  streamCount: number
  liveViewers: number
  totalViews: number
  attendees: number
  rating: number
  reviewCount: number
  organizer: string
  contact: string
  website?: string
  ticketPrice: string
  coordinates: {
    lat: number
    lng: number
  }
  photos: string[]
  cameras?: any[]
  schedule?: any[]
  highlights?: string[]
  createdAt?: string
  updatedAt?: string
}

export interface UserProfile {
  id?: string
  name: string
  email: string
  favorites: string[]
  notifications: boolean
  createdAt: string
  updatedAt?: string
}

export interface Notification {
  id?: string
  userId: string
  title: string
  message: string
  type: 'event' | 'venue' | 'system'
  entityId?: string
  read: boolean
  createdAt: string
}

// Mock data for when Firebase is not available
const mockVenues: Venue[] = [
  {
    id: '1',
    name: 'The Rooftop Bar',
    type: 'Bar',
    description: 'Stylish rooftop bar with city views',
    address: '123 Main St, Downtown',
    phone: '(555) 123-4567',
    rating: 4.5,
    reviewCount: 127,
    coordinates: { lat: 40.7128, lng: -74.0060 },
    photos: ['https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400'],
    amenities: ['WiFi', 'Live Music', 'Outdoor Seating'],
    hours: { 'Monday': '5PM-12AM', 'Tuesday': '5PM-12AM' },
    isOpen: true,
  },
  {
    id: '2', 
    name: 'Craft Coffee House',
    type: 'Cafe',
    description: 'Artisan coffee and fresh pastries',
    address: '456 Oak Ave, Midtown',
    phone: '(555) 987-6543',
    rating: 4.2,
    reviewCount: 89,
    coordinates: { lat: 40.7580, lng: -73.9855 },
    photos: ['https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400'],
    amenities: ['WiFi', 'Study Space', 'Takeout'],
    hours: { 'Monday': '6AM-8PM', 'Tuesday': '6AM-8PM' },
    isOpen: true,
  },
  {
    id: '3',
    name: 'Night Club Pulse',
    type: 'Nightclub',
    description: 'High-energy nightclub with DJ sets',
    address: '789 Party Blvd, Entertainment District',
    phone: '(555) 456-7890',
    rating: 4.0,
    reviewCount: 203,
    coordinates: { lat: 40.7505, lng: -73.9934 },
    photos: ['https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=400'],
    amenities: ['Dance Floor', 'VIP Section', 'Full Bar'],
    hours: { 'Friday': '9PM-3AM', 'Saturday': '9PM-3AM' },
    isOpen: false,
  }
]

// Venue Services
export const venueService = {
  // Get all venues
  async getVenues(): Promise<Venue[]> {
    console.log('[DATABASE] Getting venues, Firebase ready:', isFirebaseReady)
    
    if (!isFirebaseReady || !db) {
      console.log('[DATABASE] Using mock data - Firebase not configured')
      return mockVenues
    }

    try {
      const querySnapshot = await getDocs(collection(db!, 'venues'))
      const venues = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Venue[]
      console.log('[DATABASE] Retrieved', venues.length, 'venues from Firebase')
      return venues.length > 0 ? venues : mockVenues
    } catch (error) {
      console.error('[DATABASE] Error fetching venues:', error)
      console.log('[DATABASE] Falling back to mock data')
      return mockVenues
    }
  },

  // Get venue by ID
  async getVenue(id: string): Promise<Venue | null> {
    const docRef = doc(getFirebaseDb(), 'venues', id)
    const docSnap = await getDoc(docRef)
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Venue
    }
    return null
  },

  // Add new venue
  async addVenue(venue: Omit<Venue, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(getFirebaseDb(), 'venues'), {
      ...venue,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    return docRef.id
  },

  // Update venue
  async updateVenue(id: string, venue: Partial<Venue>): Promise<void> {
    const docRef = doc(getFirebaseDb(), 'venues', id)
    await updateDoc(docRef, {
      ...venue,
      updatedAt: serverTimestamp()
    })
  },

  // Delete venue
  async deleteVenue(id: string): Promise<void> {
    await deleteDoc(doc(getFirebaseDb(), 'venues', id))
  },

  // Get venues by type
  async getVenuesByType(type: string): Promise<Venue[]> {
    const q = query(collection(getFirebaseDb(), 'venues'), where('type', '==', type))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Venue[]
  }
}

// Event Services  
export const eventService = {
  // Get all events
  async getEvents(): Promise<Event[]> {
    const q = query(collection(getFirebaseDb(), 'events'), orderBy('date', 'desc'))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Event[]
  },

  // Get event by ID
  async getEvent(id: string): Promise<Event | null> {
    const docRef = doc(getFirebaseDb(), 'events', id)
    const docSnap = await getDoc(docRef)
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Event
    }
    return null
  },

  // Add new event
  async addEvent(event: Omit<Event, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(getFirebaseDb(), 'events'), {
      ...event,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    return docRef.id
  },

  // Update event
  async updateEvent(id: string, event: Partial<Event>): Promise<void> {
    const docRef = doc(getFirebaseDb(), 'events', id)
    await updateDoc(docRef, {
      ...event,
      updatedAt: serverTimestamp()
    })
  },

  // Get live events
  async getLiveEvents(): Promise<Event[]> {
    const q = query(collection(getFirebaseDb(), 'events'), where('isLive', '==', true))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Event[]
  },

  // Get featured events
  async getFeaturedEvents(): Promise<Event[]> {
    const q = query(collection(getFirebaseDb(), 'events'), where('isFeatured', '==', true))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Event[]
  }
}

// User Services
export const userService = {
  // Get user profile
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    const docRef = doc(getFirebaseDb(), 'users', userId)
    const docSnap = await getDoc(docRef)
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as UserProfile
    }
    return null
  },

  // Update user profile
  async updateUserProfile(userId: string, profile: Partial<UserProfile>): Promise<void> {
    const docRef = doc(getFirebaseDb(), 'users', userId)
    await updateDoc(docRef, {
      ...profile,
      updatedAt: serverTimestamp()
    })
  },

  // Add venue to favorites
  async addToFavorites(userId: string, venueId: string): Promise<void> {
    const docRef = doc(getFirebaseDb(), 'users', userId)
    await updateDoc(docRef, {
      favorites: arrayUnion(venueId),
      updatedAt: serverTimestamp()
    })
  },

  // Remove venue from favorites
  async removeFromFavorites(userId: string, venueId: string): Promise<void> {
    const docRef = doc(getFirebaseDb(), 'users', userId)
    await updateDoc(docRef, {
      favorites: arrayRemove(venueId),
      updatedAt: serverTimestamp()
    })
  },

  // Get user favorites
  async getUserFavorites(userId: string): Promise<Venue[]> {
    const userProfile = await this.getUserProfile(userId)
    if (!userProfile || !userProfile.favorites.length) {
      return []
    }
    
    // Get all favorite venues
    const favorites: Venue[] = []
    for (const venueId of userProfile.favorites) {
      const venue = await venueService.getVenue(venueId)
      if (venue) {
        favorites.push(venue)
      }
    }
    return favorites
  }
}

// Notification Services
export const notificationService = {
  // Get user notifications
  async getUserNotifications(userId: string): Promise<Notification[]> {
    const q = query(
      collection(getFirebaseDb(), 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(50)
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Notification[]
  },

  // Add notification
  async addNotification(notification: Omit<Notification, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(getFirebaseDb(), 'notifications'), {
      ...notification,
      createdAt: serverTimestamp()
    })
    return docRef.id
  },

  // Mark notification as read
  async markAsRead(notificationId: string): Promise<void> {
    const docRef = doc(getFirebaseDb(), 'notifications', notificationId)
    await updateDoc(docRef, { read: true })
  },

  // Mark all notifications as read
  async markAllAsRead(userId: string): Promise<void> {
    const q = query(
      collection(getFirebaseDb(), 'notifications'),
      where('userId', '==', userId),
      where('read', '==', false)
    )
    const querySnapshot = await getDocs(q)
    
    const batch = querySnapshot.docs.map(doc => 
      updateDoc(doc.ref, { read: true })
    )
    
    await Promise.all(batch)
  }
}

// Real-time listeners
export const realtimeService = {
  // Listen to live events
  onLiveEventsChange(callback: (events: Event[]) => void) {
    const q = query(collection(getFirebaseDb(), 'events'), where('isLive', '==', true))
    return onSnapshot(q, (querySnapshot) => {
      const events = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Event[]
      callback(events)
    })
  },

  // Listen to user notifications
  onNotificationsChange(userId: string, callback: (notifications: Notification[]) => void) {
    const q = query(
      collection(getFirebaseDb(), 'notifications'),
      where('userId', '==', userId),
      where('read', '==', false),
      orderBy('createdAt', 'desc')
    )
    return onSnapshot(q, (querySnapshot) => {
      const notifications = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Notification[]
      callback(notifications)
    })
  }
}
