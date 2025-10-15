'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { 
  StarIcon,
  MapPinIcon,
  PhoneIcon,
  ClockIcon,
  CameraIcon,
  HeartIcon,
  ShareIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline'
import { StarIcon as StarIconSolid, HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid'

// Mock venue data - In a real app, this would come from your database
const venueData = {
  1: {
    id: 1,
    name: 'Novotel Wollongong Northbeach',
    type: 'Hotel',
    rating: 4.5,
    reviewCount: 342,
    description: 'Stunning beachfront hotel with panoramic ocean views. Modern amenities, excellent dining, and direct beach access make this the perfect getaway destination.',
    address: '2-14 Cliff Rd, North Wollongong NSW 2500',
    phone: '(02) 4224 3111',
    website: 'https://novotel.com',
    hours: {
      'Monday': '24 hours',
      'Tuesday': '24 hours',
      'Wednesday': '24 hours',
      'Thursday': '24 hours',
      'Friday': '24 hours',
      'Saturday': '24 hours',
      'Sunday': '24 hours'
    },
    coordinates: { lat: -34.4140, lng: 150.8970 },
    photos: [
      '/api/placeholder/600/400?text=Hotel+Exterior',
      '/api/placeholder/600/400?text=Ocean+View+Room',
      '/api/placeholder/600/400?text=Restaurant',
      '/api/placeholder/600/400?text=Pool+Area',
      '/api/placeholder/600/400?text=Beach+Access'
    ],
    amenities: ['WiFi', 'Pool', 'Restaurant', 'Bar', 'Gym', 'Spa', 'Beach Access', 'Parking'],
    reviews: [
      { id: 1, author: 'Sarah M.', rating: 5, date: '2024-03-15', comment: 'Amazing ocean views and excellent service. The breakfast was outstanding!' },
      { id: 2, author: 'James L.', rating: 4, date: '2024-03-10', comment: 'Great location right on the beach. Rooms were clean and comfortable.' },
      { id: 3, author: 'Emma K.', rating: 5, date: '2024-03-05', comment: 'Perfect for a weekend getaway. Staff were incredibly helpful and friendly.' }
    ]
  },
  2: {
    id: 2,
    name: 'Diggies Beach Cafe',
    type: 'Restaurant',
    rating: 4.2,
    reviewCount: 1250,
    description: 'Iconic beachfront cafe serving fresh seafood, gourmet burgers, and specialty coffee with unbeatable ocean views.',
    address: 'North Beach, Wollongong NSW 2500',
    phone: '(02) 4226 2688',
    website: 'https://diggies.com.au',
    hours: {
      'Monday': '7:00 AM - 10:00 PM',
      'Tuesday': '7:00 AM - 10:00 PM',
      'Wednesday': '7:00 AM - 10:00 PM',
      'Thursday': '7:00 AM - 10:00 PM',
      'Friday': '7:00 AM - 11:00 PM',
      'Saturday': '7:00 AM - 11:00 PM',
      'Sunday': '7:00 AM - 10:00 PM'
    },
    coordinates: { lat: -34.4158, lng: 150.9058 },
    photos: [
      '/api/placeholder/600/400?text=Cafe+Exterior',
      '/api/placeholder/600/400?text=Ocean+View+Dining',
      '/api/placeholder/600/400?text=Fresh+Seafood',
      '/api/placeholder/600/400?text=Coffee+Bar',
      '/api/placeholder/600/400?text=Sunset+Deck'
    ],
    amenities: ['Outdoor Seating', 'Ocean View', 'WiFi', 'Takeaway', 'Kids Menu', 'Wheelchair Access'],
    reviews: [
      { id: 1, author: 'Mike D.', rating: 4, date: '2024-03-18', comment: 'Great fish and chips with a view! Service was quick and friendly.' },
      { id: 2, author: 'Lisa R.', rating: 5, date: '2024-03-12', comment: 'Perfect spot for brunch. The avocado toast was incredible!' },
      { id: 3, author: 'Tom B.', rating: 4, date: '2024-03-08', comment: 'Busy but worth the wait. Amazing location right on the beach.' }
    ]
  }
}

export default function VenuePage() {
  const params = useParams()
  const venueId = params.id as string
  const venue = venueData[parseInt(venueId) as keyof typeof venueData]
  
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)
  const [isFavorite, setIsFavorite] = useState(false)
  const [showAllReviews, setShowAllReviews] = useState(false)

  if (!venue) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Venue Not Found</h1>
          <Link href="/explore" className="text-purple-600 hover:text-purple-700">
            ← Back to Explore
          </Link>
        </div>
      </div>
    )
  }

  const nextPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev + 1) % venue.photos.length)
  }

  const prevPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev - 1 + venue.photos.length) % venue.photos.length)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link href="/explore" className="inline-flex items-center text-purple-600 hover:text-purple-700 mb-4">
            <ChevronLeftIcon className="h-5 w-5 mr-1" />
            Back to Explore
          </Link>
        </div>
      </div>

      {/* Photo Gallery */}
      <div className="relative h-96 bg-gray-300">
        <img 
          src={venue.photos[currentPhotoIndex]} 
          alt={venue.name}
          className="w-full h-full object-cover"
        />
        
        {/* Photo Navigation */}
        <button 
          onClick={prevPhoto}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
        >
          <ChevronLeftIcon className="h-6 w-6" />
        </button>
        <button 
          onClick={nextPhoto}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
        >
          <ChevronRightIcon className="h-6 w-6" />
        </button>

        {/* Photo Counter */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
          {currentPhotoIndex + 1} / {venue.photos.length}
        </div>

        {/* Action Buttons */}
        <div className="absolute top-4 right-4 flex space-x-2">
          <button 
            onClick={() => setIsFavorite(!isFavorite)}
            className="bg-white dark:bg-gray-800 p-2 rounded-full shadow-lg hover:shadow-xl transition-shadow"
          >
            {isFavorite ? (
              <HeartIconSolid className="h-6 w-6 text-red-500" />
            ) : (
              <HeartIcon className="h-6 w-6 text-gray-600 dark:text-gray-300" />
            )}
          </button>
          <button className="bg-white dark:bg-gray-800 p-2 rounded-full shadow-lg hover:shadow-xl transition-shadow">
            <ShareIcon className="h-6 w-6 text-gray-600 dark:text-gray-300" />
          </button>
        </div>
      </div>

      {/* Venue Details */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Venue Header */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-6 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{venue.name}</h1>
                  <p className="text-lg text-purple-600 mb-2">{venue.type}</p>
                  <div className="flex items-center">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <StarIconSolid 
                          key={i} 
                          className={`h-5 w-5 ${i < Math.floor(venue.rating) ? 'text-yellow-400' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                    <span className="ml-2 text-lg font-semibold text-gray-900 dark:text-white">{venue.rating}</span>
                    <span className="ml-2 text-gray-600 dark:text-gray-400">({venue.reviewCount} reviews)</span>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">{venue.description}</p>
            </div>

            {/* Contact & Hours */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Contact & Hours</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center mb-3">
                    <MapPinIcon className="h-5 w-5 text-gray-500 mr-3" />
                    <span className="text-gray-700 dark:text-gray-300">{venue.address}</span>
                  </div>
                  <div className="flex items-center mb-3">
                    <PhoneIcon className="h-5 w-5 text-gray-500 mr-3" />
                    <a href={`tel:${venue.phone}`} className="text-purple-600 hover:text-purple-700">{venue.phone}</a>
                  </div>
                  {venue.website && (
                    <div className="flex items-center">
                      <CameraIcon className="h-5 w-5 text-gray-500 mr-3" />
                      <a href={venue.website} target="_blank" rel="noopener noreferrer" className="text-purple-600 hover:text-purple-700">
                        Visit Website
                      </a>
                    </div>
                  )}
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Opening Hours</h3>
                  {Object.entries(venue.hours).map(([day, hours]) => (
                    <div key={day} className="flex justify-between py-1">
                      <span className="text-gray-700 dark:text-gray-300">{day}</span>
                      <span className="text-gray-600 dark:text-gray-400">{hours}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Amenities */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {venue.amenities.map((amenity, index) => (
                  <span 
                    key={index}
                    className="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-3 py-1 rounded-full text-sm"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>

            {/* Reviews */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Reviews</h2>
              
              <div className="space-y-4">
                {(showAllReviews ? venue.reviews : venue.reviews.slice(0, 2)).map((review) => (
                  <div key={review.id} className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-b-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <span className="font-semibold text-gray-900 dark:text-white">{review.author}</span>
                        <div className="flex items-center ml-3">
                          {[...Array(5)].map((_, i) => (
                            <StarIconSolid 
                              key={i} 
                              className={`h-4 w-4 ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}`} 
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-gray-500 text-sm">{review.date}</span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300">{review.comment}</p>
                  </div>
                ))}
              </div>

              {venue.reviews.length > 2 && (
                <button 
                  onClick={() => setShowAllReviews(!showAllReviews)}
                  className="mt-4 text-purple-600 hover:text-purple-700 font-medium"
                >
                  {showAllReviews ? 'Show Less' : `Show All ${venue.reviews.length} Reviews`}
                </button>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-6 shadow-sm sticky top-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
              
              <div className="space-y-3">
                <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors">
                  Book Now
                </button>
                <button className="w-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white py-3 px-4 rounded-lg font-semibold transition-colors">
                  Get Directions
                </button>
                <button className="w-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white py-3 px-4 rounded-lg font-semibold transition-colors">
                  Call Venue
                </button>
              </div>

              {/* Map Preview */}
              <div className="mt-6">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Location</h4>
                <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <span className="text-gray-500">Map Preview</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
