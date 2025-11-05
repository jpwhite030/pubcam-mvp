'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import ChatBox from '@/components/ChatBox'
import StreamPlayer from '@/components/StreamPlayer'
import StreamInfo from '@/components/StreamInfo'
import RelatedStreams from '@/components/RelatedStreams'
import { 
  HeartIcon, 
  ShareIcon, 
  FlagIcon,
  UserGroupIcon,
  EyeIcon
} from '@heroicons/react/24/outline'

// Mock stream data
const mockStream = {
  id: '1',
  title: 'Times Square Live - New Year\'s Eve Countdown',
  description: 'Watch the iconic Times Square ball drop live! Join thousands of viewers celebrating the New Year in the heart of NYC.',
  streamer: {
    id: 'nyc-cams',
    name: 'NYC Public Cams',
    avatar: '/api/placeholder/40/40',
    verified: true,
    followers: 125000
  },
  viewers: 12543,
  likes: 892,
  category: 'Events',
  location: 'New York, NY',
  tags: ['nyc', 'new-year', 'live-event', 'celebration'],
  isLive: true,
  startedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
  quality: 'HD 1080p'
}

export default function LiveStreamPage() {
  const params = useParams()
  const [stream] = useState(mockStream)
  const [isLiked, setIsLiked] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)

  const handleLike = () => {
    setIsLiked(!isLiked)
  }

  const handleShare = () => {
    setShowShareModal(true)
  }

  const formatDuration = (startTime: Date) => {
    const now = new Date()
    const diff = now.getTime() - startTime.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    return `${hours}h ${minutes}m`
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Video Player */}
          <div className="bg-black rounded-lg overflow-hidden aspect-video">
            <StreamPlayer streamId={stream.id} />
          </div>

          {/* Stream Info */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="live-indicator">LIVE</span>
                  <div className="flex items-center text-sm text-gray-500">
                    <EyeIcon className="h-4 w-4 mr-1" />
                    {stream.viewers.toLocaleString()} viewers
                  </div>
                  <div className="text-sm text-gray-500">
                    Started {formatDuration(stream.startedAt)} ago
                  </div>
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {stream.title}
                </h1>
                <p className="text-gray-600 mb-4">
                  {stream.description}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleLike}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    isLiked 
                      ? 'bg-red-100 text-red-600' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <HeartIcon className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
                  <span>{(stream.likes + (isLiked ? 1 : 0)).toLocaleString()}</span>
                </button>

                <button
                  onClick={handleShare}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <ShareIcon className="h-5 w-5" />
                  <span>Share</span>
                </button>

                <button className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors">
                  <FlagIcon className="h-5 w-5" />
                  <span>Report</span>
                </button>
              </div>

              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span className="bg-gray-100 px-3 py-1 rounded-full">
                  {stream.category}
                </span>
                <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full">
                  {stream.quality}
                </span>
              </div>
            </div>

            {/* Tags */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex flex-wrap gap-2">
                {stream.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-sm bg-purple-100 text-purple-600 px-3 py-1 rounded-full hover:bg-purple-200 cursor-pointer"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Streamer Info */}
          <StreamInfo streamer={stream.streamer} location={stream.location} />

          {/* Related Streams */}
          <RelatedStreams currentStreamId={stream.id} category={stream.category} />
        </div>

        {/* Chat sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-6">
            <ChatBox streamId={stream.id} />
          </div>
        </div>
      </div>
    </div>
  )
}
