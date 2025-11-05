import { collection, getDocs, addDoc } from 'firebase/firestore'
import { db, isFirebaseReady } from './firebase'

// Firebase venue type - matches your actual database structure
export interface FirebaseVenue {
  id?: string
  name: string
  address: string
  contact?: string
  description?: string
  img?: string
  type?: string
  rating?: number
  isOpen?: boolean
}

// Simple Firebase venue service
export const firebaseVenueService = {
  async getVenues(): Promise<FirebaseVenue[]> {
    console.log('[FIREBASE_VENUE_SERVICE] Getting venues, Firebase ready:', isFirebaseReady)
    
    if (!isFirebaseReady || !db) {
      console.log('[FIREBASE_VENUE_SERVICE] Firebase not available')
      return []
    }

    try {
      console.log('[FIREBASE_VENUE_SERVICE] Fetching from Firestore...')
      const querySnapshot = await getDocs(collection(db, 'venues'))
      const venues = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as FirebaseVenue[]
      
      console.log('[FIREBASE_VENUE_SERVICE] Successfully fetched', venues.length, 'venues')
      return venues
    } catch (error) {
      console.error('[FIREBASE_VENUE_SERVICE] Error fetching venues:', error)
      return []
    }
  },

  async addVenue(venue: Omit<FirebaseVenue, 'id'>): Promise<string | null> {
    if (!isFirebaseReady || !db) {
      console.log('[FIREBASE_VENUE_SERVICE] Firebase not available for adding venue')
      return null
    }

    try {
      console.log('[FIREBASE_VENUE_SERVICE] Adding venue:', venue.name)
      const docRef = await addDoc(collection(db, 'venues'), {
        ...venue,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      console.log('[FIREBASE_VENUE_SERVICE] Successfully added venue with ID:', docRef.id)
      return docRef.id
    } catch (error) {
      console.error('[FIREBASE_VENUE_SERVICE] Error adding venue:', error)
      return null
    }
  }
}
