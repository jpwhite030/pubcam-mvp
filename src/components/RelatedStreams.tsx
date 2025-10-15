'use client'

import Link from 'next/link'
import StreamCard from './StreamCard'

interface RelatedStreamsProps {
  currentStreamId: string
  category: string
}

// Mock related streams data
const mockRelatedStreams = [
  {
    id: '2',
    title: 'Central Park Live',
    location: 'New York, NY',
    viewers: 8234,
    thumbnail: '/api/placeholder/320/180',
    isLive: true,
    category: 'Nature'
  },
  {
    id: '3',
    title: 'Brooklyn Bridge View',
    location: 'New York, NY',
    viewers: 6421,
    thumbnail: '/api/placeholder/320/180',
    isLive: true,
    category: 'Landmarks'
  },
  {
    id: '4',
    title: 'Wall Street Cam',
    location: 'New York, NY',
    viewers: 4328,
    thumbnail: '/api/placeholder/320/180',
    isLive: true,
    category: 'Business'
  }
]

export default function RelatedStreams({ currentStreamId, category }: RelatedStreamsProps) {
  // Filter out the current stream
  const relatedStreams = mockRelatedStreams.filter(stream => stream.id !== currentStreamId)

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Related Streams</h3>
        <Link 
          href={`/explore?category=${category.toLowerCase()}`}
          className="text-purple-600 hover:text-purple-700 text-sm font-medium"
        >
          View more →
        </Link>
      </div>
      
      <div className="space-y-4">
        {relatedStreams.map((stream) => (
          <StreamCard key={stream.id} stream={stream} />
        ))}
      </div>
      
      {relatedStreams.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No related streams available</p>
        </div>
      )}
    </div>
  )
}
