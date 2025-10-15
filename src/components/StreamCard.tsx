'use client'

import Link from 'next/link'
import Image from 'next/image'
import { EyeIcon, MapPinIcon } from '@heroicons/react/24/outline'

interface Stream {
  id: string
  title: string
  location: string
  viewers: number
  thumbnail: string
  isLive: boolean
  category: string
}

interface StreamCardProps {
  stream: Stream
}

export default function StreamCard({ stream }: StreamCardProps) {
  const formatViewers = (count: number) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}k`
    }
    return count.toString()
  }

  return (
    <Link href={`/stream/${stream.id}`} className="group">
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
        <div className="relative aspect-video bg-gray-200">
          {/* Placeholder for video thumbnail */}
          <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center">
            <div className="text-gray-500 text-sm">Stream Preview</div>
          </div>
          
          {/* Live indicator */}
          {stream.isLive && (
            <div className="absolute top-3 left-3">
              <span className="live-indicator">LIVE</span>
            </div>
          )}
          
          {/* Category badge */}
          <div className="absolute top-3 right-3">
            <span className="bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
              {stream.category}
            </span>
          </div>
          
          {/* Viewer count */}
          <div className="absolute bottom-3 right-3 flex items-center space-x-1 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
            <EyeIcon className="h-3 w-3" />
            <span>{formatViewers(stream.viewers)}</span>
          </div>
        </div>
        
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
            {stream.title}
          </h3>
          <div className="flex items-center mt-2 text-sm text-gray-500">
            <MapPinIcon className="h-4 w-4 mr-1" />
            {stream.location}
          </div>
        </div>
      </div>
    </Link>
  )
}
