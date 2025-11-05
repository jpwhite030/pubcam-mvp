'use client'
import { useState, useEffect } from 'react'
import { 
  StarIcon, 
  ChevronLeftIcon, 
  ChevronRightIcon, 
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline'
import Link from 'next/link'
import GoogleMapComponent from '@/components/GoogleMapComponent'
import { useOnboarding } from '@/contexts/OnboardingContext'



// Simple venue interface matching your Firebase structure
interface Venue {
  id: string
  name: string
  address: string
  description?: string
  img?: string
  contact?: string
  type?: string
  rating?: number
  isOpen?: boolean
  lat?: number
  lng?: number
  isFavorite?: boolean
}

// Filter and sort options
interface FilterOptions {
  searchTerm: string
  venueType: string
  rating: string
  status: string
  sortBy: string
}

const venueTypes = ['All', 'Cocktail Bar', 'Bar', 'Night Club']
const ratingOptions = ['All', '4+ Stars', '3+ Stars', '2+ Stars']
const statusOptions = ['All', 'Open', 'Closed']
const sortOptions = [
  { value: 'name', label: 'Name A-Z' },
  { value: 'name-desc', label: 'Name Z-A' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'rating-desc', label: 'Lowest Rated' }
]

// Helper function to infer venue type from name
function inferVenueType(name: string): string {
  const lowerName = name.toLowerCase()
  if (lowerName.includes('cocktail') || lowerName.includes('lounge') || lowerName.includes('mixology')) return 'Cocktail Bar'
  if (lowerName.includes('nightclub') || lowerName.includes('night club') || lowerName.includes('club')) return 'Night Club'
  if (lowerName.includes('bar') || lowerName.includes('pub') || lowerName.includes('tavern')) return 'Bar'
  return 'Bar' // Default to Bar for any other venue
}

// Filter and sort venues based on criteria
function filterAndSortVenues(venues: Venue[], filters: FilterOptions): Venue[] {
  if (!venues || venues.length === 0) {
    return []
  }
  
  let filtered = [...venues]

  // Apply search filter
  if (filters.searchTerm) {
    const searchLower = filters.searchTerm.toLowerCase()
    filtered = filtered.filter(venue => 
      (venue.name || '').toLowerCase().includes(searchLower) ||
      (venue.address || '').toLowerCase().includes(searchLower) ||
      (venue.description || '').toLowerCase().includes(searchLower) ||
      (venue.type || '').toLowerCase().includes(searchLower)
    )
  }

  // Apply venue type filter
  if (filters.venueType !== 'All') {
    filtered = filtered.filter(venue => venue.type === filters.venueType)
  }

  // Apply rating filter
  if (filters.rating !== 'All') {
    try {
      const minRating = parseInt(filters.rating.charAt(0))
      if (!isNaN(minRating)) {
        filtered = filtered.filter(venue => (venue.rating || 0) >= minRating)
      }
    } catch (error) {
      console.warn('Error parsing rating filter:', error)
    }
  }

  // Apply status filter
  if (filters.status !== 'All') {
    const isOpenFilter = filters.status === 'Open'
    filtered = filtered.filter(venue => venue.isOpen === isOpenFilter)
  }

  // Apply sorting
  filtered.sort((a, b) => {
    switch (filters.sortBy) {
      case 'name':
        return a.name.localeCompare(b.name)
      case 'name-desc':
        return b.name.localeCompare(a.name)
      case 'rating':
        return (b.rating || 0) - (a.rating || 0)
      case 'rating-desc':
        return (a.rating || 0) - (b.rating || 0)
      default:
        return 0
    }
  })

  return filtered
}



// Carousel component for venues
function VenueCarousel({ venues, title }: { venues: Venue[], title: string }) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const venuesPerSlide = 3
  const totalSlides = Math.ceil(venues.length / venuesPerSlide)

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides)
  }

  const getCurrentVenues = () => {
    const start = currentSlide * venuesPerSlide
    return venues.slice(start, start + venuesPerSlide)
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">{title}</h2>
      </div>
      
      <div className="relative overflow-hidden">
        <div 
          className="flex transition-transform duration-300 ease-in-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {Array.from({ length: totalSlides }).map((_, slideIndex) => (
            <div key={slideIndex} className="flex gap-6 min-w-full">
              {venues.slice(slideIndex * venuesPerSlide, (slideIndex + 1) * venuesPerSlide).map((venue, index) => (
                <div key={venue.id} className="flex-1">
                  <VenueCard venue={venue} index={slideIndex * venuesPerSlide + index} />
                </div>
              ))}
              {/* Fill empty slots if less than 3 venues in slide */}
              {venues.slice(slideIndex * venuesPerSlide, (slideIndex + 1) * venuesPerSlide).length < venuesPerSlide && 
                Array.from({ length: venuesPerSlide - venues.slice(slideIndex * venuesPerSlide, (slideIndex + 1) * venuesPerSlide).length }).map((_, emptyIndex) => (
                  <div key={`empty-${slideIndex}-${emptyIndex}`} className="flex-1"></div>
                ))
              }
            </div>
          ))}
        </div>
      </div>
      
      {totalSlides > 1 && (
        <div className="flex justify-center items-center mt-4 gap-4">
          <button
            onClick={prevSlide}
            className="p-2 bg-gray-700 hover:bg-gray-600 rounded-full transition-colors"
          >
            <ChevronLeftIcon className="h-5 w-5 text-white" />
          </button>
          
          <div className="flex gap-2">
            {Array.from({ length: totalSlides }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentSlide ? 'bg-purple-500' : 'bg-gray-600'
                }`}
              />
            ))}
          </div>
          
          <button
            onClick={nextSlide}
            className="p-2 bg-gray-700 hover:bg-gray-600 rounded-full transition-colors"
          >
            <ChevronRightIcon className="h-5 w-5 text-white" />
          </button>
        </div>
      )}
    </div>
  )
}

// Individual venue card component
function VenueCard({ venue, index }: { venue: Venue, index: number }) {
  const venueUrl = `/venue/${encodeURIComponent(venue.id || venue.name || 'unknown')}`
  
  return (
    <Link href={venueUrl} className="block">
      <div className="w-full rounded-lg overflow-hidden bg-gray-800 h-64 relative group cursor-pointer hover:scale-105 transition-transform duration-200">
      {/* Gradient Background */}
      <div className={`relative h-48 ${
        index % 3 === 0 ? 'bg-gradient-to-br from-orange-400 to-red-600' :
        index % 3 === 1 ? 'bg-gradient-to-br from-teal-400 to-blue-600' :
        'bg-gradient-to-br from-purple-400 to-pink-600'
      }`}>
        
        {/* Venue Icon/Image */}
        <div className="absolute inset-0 flex items-center justify-center">
          {venue.img && venue.img.trim() !== '' ? (
            <>
              <img 
                src={
                  venue.img.startsWith('data:') 
                    ? venue.img // Use base64 images directly
                    : `/api/proxy-image?url=${encodeURIComponent(venue.img)}` // Proxy external images
                }
                alt={venue.name}
                className="w-full h-full object-cover"
                onLoad={() => {
                  console.log(`✅ Successfully loaded image for ${venue.name}`);
                }}
                onError={(e) => {
                  console.log(`❌ Failed to load image for ${venue.name}:`, venue.img);
                  const target = e.currentTarget;
                  target.style.display = 'none';
                  // Show fallback icon when image fails
                  const parent = target.parentElement;
                  if (parent) {
                    const fallback = document.createElement('div');
                    fallback.className = 'text-white text-8xl opacity-80';
                    fallback.innerHTML = venue.name?.toLowerCase().includes('hotel') ? '🏨' :
                     venue.name?.toLowerCase().includes('restaurant') || venue.name?.toLowerCase().includes('cafe') ? '🍽️' :
                     venue.name?.toLowerCase().includes('coffee') || venue.name?.toLowerCase().includes('cafe') ? '☕' :
                     venue.name?.toLowerCase().includes('bar') || venue.name?.toLowerCase().includes('pub') ? '🍺' :
                     venue.name?.toLowerCase().includes('servo') || venue.name?.toLowerCase().includes('service') || venue.name?.toLowerCase().includes('station') ? '⛽' :
                     venue.name?.toLowerCase().includes('music') ? '🎵' : '🏢';
                    parent.appendChild(fallback);
                  }
                }}
              />
            </>
          ) : (
            <div className="text-white text-8xl opacity-80">
              {venue.name?.toLowerCase().includes('hotel') ? '🏨' :
               venue.name?.toLowerCase().includes('restaurant') || venue.name?.toLowerCase().includes('cafe') ? '🍽️' :
               venue.name?.toLowerCase().includes('coffee') || venue.name?.toLowerCase().includes('cafe') ? '☕' :
               venue.name?.toLowerCase().includes('bar') || venue.name?.toLowerCase().includes('pub') ? '🍺' :
               venue.name?.toLowerCase().includes('servo') || venue.name?.toLowerCase().includes('service') || venue.name?.toLowerCase().includes('station') ? '⛽' :
               venue.name?.toLowerCase().includes('music') ? '🎵' :
               '🏢'}
            </div>
          )}
        </div>
      </div>
      
      {/* Bottom Info Section */}
      <div className="absolute bottom-0 left-0 right-0 bg-gray-800 p-3">
        <h3 className="text-white font-semibold text-sm mb-1 truncate">
          {venue.name || 'Venue Name'}
        </h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="flex items-center">
              <StarIcon className="h-4 w-4 text-yellow-400 mr-1" />
              <span className="text-yellow-400 text-xs">
                {venue.rating ? venue.rating.toFixed(1) : 'N/A'}
              </span>
            </div>
            {venue.type && (
              <span className="text-xs text-gray-400 px-2 py-1 bg-gray-700 rounded">
                {venue.type}
              </span>
            )}
            {venue.isOpen !== undefined && (
              <span className={`text-xs px-2 py-1 rounded ${
                venue.isOpen ? 'text-green-400 bg-green-900/30' : 'text-red-400 bg-red-900/30'
              }`}>
                {venue.isOpen ? 'Open' : 'Closed'}
              </span>
            )}
          </div>
          {venue.isFavorite && (
            <div className="text-red-500 text-sm">❤️</div>
          )}
        </div>
      </div>
    </div>
    </Link>
  )
}

// Search and Filter Component
function SearchAndFilter({ 
  filters, 
  onFiltersChange, 
  totalVenues, 
  filteredCount 
}: { 
  filters: FilterOptions
  onFiltersChange: (filters: FilterOptions) => void
  totalVenues: number
  filteredCount: number
}) {
  const [showFilters, setShowFilters] = useState(false)

  const handleFilterChange = (key: keyof FilterOptions, value: string) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const clearAllFilters = () => {
    onFiltersChange({
      searchTerm: '',
      venueType: 'All',
      rating: 'All',
      status: 'All',
      sortBy: 'name'
    })
  }

  const hasActiveFilters = filters.searchTerm || 
    filters.venueType !== 'All' || 
    filters.rating !== 'All' || 
    filters.status !== 'All' ||
    filters.sortBy !== 'name'

  return (
    <div className="mb-6">
      {/* Search Bar */}
      <div className="relative mb-4">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search venues by name, type, or address..."
          value={filters.searchTerm}
          onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
      </div>

      {/* Filter Toggle and Results Count */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white hover:bg-gray-700 transition-colors"
          >
            <FunnelIcon className="h-4 w-4" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="bg-purple-500 text-xs px-2 py-1 rounded-full">
                Active
              </span>
            )}
          </button>
          
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="flex items-center space-x-1 px-3 py-2 text-gray-400 hover:text-white transition-colors"
            >
              <XMarkIcon className="h-4 w-4" />
              <span className="text-sm">Clear All</span>
            </button>
          )}
        </div>
        
        <div className="text-sm text-gray-400">
          Showing {filteredCount} of {totalVenues} venues
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Venue Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Venue Type
              </label>
              <select
                value={filters.venueType}
                onChange={(e) => handleFilterChange('venueType', e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {venueTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Rating Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Rating
              </label>
              <select
                value={filters.rating}
                onChange={(e) => handleFilterChange('rating', e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {ratingOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {statusOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            {/* Sort Options */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Sort By
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ExplorePage() {
  const { setCurrentPage } = useOnboarding()
  const [venues, setVenues] = useState<Venue[]>([])
  const [filteredVenues, setFilteredVenues] = useState<Venue[]>([])
  const [filters, setFilters] = useState<FilterOptions>({
    searchTerm: '',
    venueType: 'All',
    rating: 'All',
    status: 'All',
    sortBy: 'name'
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    setCurrentPage('explore')
  }, [setCurrentPage])

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        console.log('[EXPLORE] Fetching venues from API...')
        const response = await fetch('/api/venues')
        const venueList = await response.json()
        
        console.log('[EXPLORE] Got venues from API:', venueList.length, 'venues')
        
        // Log coordinate data for each venue
        venueList.forEach((venue: any) => {
          console.log(`📍 ${venue.name}:`, {
            latitude: venue.latitude,
            longitude: venue.longitude,
            lat: venue.lat,
            lng: venue.lng,
            coordinates: venue.coordinates
          })
        })
        
        const processedVenues = venueList.map((venue: any) => ({
          ...venue,
          isFavorite: Math.random() > 0.7,
          isOpen: venue.isOpen !== undefined ? venue.isOpen : Math.random() > 0.3,
        }))

        setVenues(processedVenues)
        setLoading(false)
        
      } catch (err) {
        console.error('[EXPLORE] Error fetching venues:', err)
        setError('Failed to load venues')
        setLoading(false)
      }
    }

    fetchVenues()
  }, [])

  // Filter and sort venues when filters change
  useEffect(() => {
    try {
      const filtered = filterAndSortVenues(venues, filters)
      setFilteredVenues(filtered)
    } catch (error) {
      console.error('Error filtering venues:', error)
      setFilteredVenues(venues) // Fallback to showing all venues
    }
  }, [venues, filters])

  const handleFiltersChange = (newFilters: FilterOptions) => {
    setFilters(newFilters)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-4">
        <h1 className="text-2xl font-bold text-center mb-4">Explore</h1>
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading venues...</p>
        </div>
      </div>
    )
  }

  // Commented out error display to always show the page with fallback data
  // if (error && error !== 'Firebase not ready') {
  //   return (
  //     <div className="min-h-screen bg-gray-900 text-white p-4">
  //       <h1 className="text-2xl font-bold text-center mb-4">Explore</h1>
  //       <div className="text-center text-red-400">
  //         <p>Something went wrong loading venue data.</p>
  //         <p className="text-sm mt-2">Error: {error}</p>
  //         <p className="text-sm mt-2">Firebase Ready: {isFirebaseReady ? 'YES' : 'NO'}</p>
  //         <button 
  //           onClick={() => window.location.reload()} 
  //           className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
  //         >
  //           Retry
  //         </button>
  //       </div>
  //     </div>
  //   )
  // }

  // Separate venues into favorites
  const favoriteVenues = filteredVenues.filter(venue => venue.isFavorite)

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="p-4">
        <h1 className="text-2xl font-bold text-center mb-6">Explore</h1>
        
        {/* Search and Filter Section */}
        <SearchAndFilter 
          filters={filters}
          onFiltersChange={handleFiltersChange}
          totalVenues={venues.length}
          filteredCount={filteredVenues.length}
        />
        
        {/* Interactive Map Section */}
        <div data-onboarding="venue-map">
          <GoogleMapComponent venues={filteredVenues} height="400px" />
        </div>
        
        {/* Featured/Favorite Venues */}
        {favoriteVenues.length > 0 && (
          <VenueCarousel 
            venues={favoriteVenues} 
            title={`Featured Venues (${favoriteVenues.length})`}
          />
        )}
        
        {/* All Filtered Venues */}
        {filteredVenues.length > 0 && (
          <VenueCarousel 
            venues={filteredVenues} 
            title={`${filters.searchTerm || filters.venueType !== 'All' || filters.rating !== 'All' || filters.status !== 'All' ? 'Filtered' : 'All'} Venues (${filteredVenues.length})`}
          />
        )}
        
        {/* No Results Message */}
        {filteredVenues.length === 0 && venues.length > 0 && (
          <div className="text-center text-gray-400 py-12">
            <MagnifyingGlassIcon className="h-16 w-16 mx-auto mb-4 text-gray-600" />
            <h3 className="text-lg font-medium mb-2">No venues found</h3>
            <p className="text-sm">Try adjusting your search or filter criteria</p>
          </div>
        )}
        
        {/* No Venues Message */}
        {venues.length === 0 && !loading && (
          <div className="text-center text-gray-400">
            <p>No venues found in Firebase</p>
          </div>
        )}
      </div>
    </div>
  )
}
