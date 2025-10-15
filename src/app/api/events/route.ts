import { NextResponse } from 'next/server'

// Mock event data
const mockEvents = [
  {
    id: '1',
    title: 'New Year\'s Eve Celebration - Times Square',
    description: 'Join millions watching the iconic ball drop in Times Square. Multiple camera angles available.',
    location: 'New York, NY',
    date: '2024-12-31',
    time: '20:00',
    category: 'Celebration',
    streamCount: 25,
    attendees: 150000,
    thumbnail: '/api/placeholder/400/250',
    isLive: false,
    isFeatured: true,
    organizer: 'NYC Events'
  },
  {
    id: '2',
    title: 'Cherry Blossom Festival',
    description: 'Experience the beautiful cherry blossoms in full bloom around the Tidal Basin.',
    location: 'Washington, DC',
    date: '2024-04-15',
    time: '08:00',
    category: 'Nature',
    streamCount: 12,
    attendees: 85000,
    thumbnail: '/api/placeholder/400/250',
    isLive: false,
    isFeatured: true,
    organizer: 'DC Parks'
  }
]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')
  const search = searchParams.get('search')
  const featured = searchParams.get('featured') === 'true'
  const limit = parseInt(searchParams.get('limit') || '10')
  const page = parseInt(searchParams.get('page') || '1')

  let filteredEvents = [...mockEvents]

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
}
