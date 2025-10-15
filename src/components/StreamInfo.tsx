'use client'

import Link from 'next/link'
import { MapPinIcon, UserGroupIcon, ShieldCheckIcon } from '@heroicons/react/24/outline'

interface Streamer {
  id: string
  name: string
  avatar: string
  verified: boolean
  followers: number
}

interface StreamInfoProps {
  streamer: Streamer
  location: string
}

export default function StreamInfo({ streamer, location }: StreamInfoProps) {
  const formatFollowers = (count: number) => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`
    }
    return count.toString()
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-lg">
              {streamer.name[0].toUpperCase()}
            </span>
          </div>
          
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-900">{streamer.name}</h3>
              {streamer.verified && (
                <ShieldCheckIcon className="h-5 w-5 text-blue-500" />
              )}
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <div className="flex items-center space-x-1">
                <UserGroupIcon className="h-4 w-4" />
                <span>{formatFollowers(streamer.followers)} followers</span>
              </div>
              <div className="flex items-center space-x-1">
                <MapPinIcon className="h-4 w-4" />
                <span>{location}</span>
              </div>
            </div>
          </div>
        </div>
        
        <Link
          href={`/streamer/${streamer.id}`}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
        >
          Follow
        </Link>
      </div>
      
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-3 gap-4 text-center text-sm">
          <div>
            <div className="font-semibold text-gray-900">156</div>
            <div className="text-gray-500">Total Streams</div>
          </div>
          <div>
            <div className="font-semibold text-gray-900">2.4M</div>
            <div className="text-gray-500">Total Views</div>
          </div>
          <div>
            <div className="font-semibold text-gray-900">98%</div>
            <div className="text-gray-500">Uptime</div>
          </div>
        </div>
      </div>
    </div>
  )
}
