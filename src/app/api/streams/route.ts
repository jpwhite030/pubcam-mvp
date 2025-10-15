import { NextResponse } from 'next/server'

// Mock stream data - in production, this would come from your database
const mockStreams = [
  {
    id: '1',
    title: 'Times Square Live',
    location: 'New York, NY',
    viewers: 12543,
    thumbnail: '/api/placeholder/320/180',
    isLive: true,
    category: 'City Cam',
    quality: 'HD 1080p',
    uptime: 99.8,
    startedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: '2',
    title: 'Beach Cam - Santa Monica',
    location: 'Los Angeles, CA',
    viewers: 8932,
    thumbnail: '/api/placeholder/320/180',
    isLive: true,
    category: 'Nature',
    quality: 'HD 720p',
    uptime: 95.2,
    startedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
  },
  {
    id: '3',
    title: 'Downtown Traffic',
    location: 'Chicago, IL',
    viewers: 6421,
    thumbnail: '/api/placeholder/320/180',
    isLive: true,
    category: 'Traffic',
    quality: 'HD 1080p',
    uptime: 98.5,
    startedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
  }
]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')
  const search = searchParams.get('search')
  const limit = parseInt(searchParams.get('limit') || '10')
  const page = parseInt(searchParams.get('page') || '1')

  let filteredStreams = [...mockStreams]

  // Filter by category
  if (category && category !== 'all') {
    filteredStreams = filteredStreams.filter(stream => 
      stream.category.toLowerCase() === category.toLowerCase()
    )
  }

  // Filter by search query
  if (search) {
    const searchLower = search.toLowerCase()
    filteredStreams = filteredStreams.filter(stream =>
      stream.title.toLowerCase().includes(searchLower) ||
      stream.location.toLowerCase().includes(searchLower)
    )
  }

  // Pagination
  const startIndex = (page - 1) * limit
  const endIndex = startIndex + limit
  const paginatedStreams = filteredStreams.slice(startIndex, endIndex)

  return NextResponse.json({
    streams: paginatedStreams,
    pagination: {
      current: page,
      total: Math.ceil(filteredStreams.length / limit),
      hasNext: endIndex < filteredStreams.length,
      hasPrev: page > 1
    },
    total: filteredStreams.length
  })
}
