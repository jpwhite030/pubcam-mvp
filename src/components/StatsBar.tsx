'use client'

import { EyeIcon, VideoCameraIcon, MapPinIcon, UserGroupIcon } from '@heroicons/react/24/outline'

export default function StatsBar() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-lg mx-auto mb-3">
            <VideoCameraIcon className="h-6 w-6 text-red-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">1,234</div>
          <div className="text-sm text-gray-500">Live Streams</div>
        </div>
        
        <div className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mx-auto mb-3">
            <EyeIcon className="h-6 w-6 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">89.2K</div>
          <div className="text-sm text-gray-500">Active Viewers</div>
        </div>
        
        <div className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mx-auto mb-3">
            <MapPinIcon className="h-6 w-6 text-green-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">156</div>
          <div className="text-sm text-gray-500">Locations</div>
        </div>
        
        <div className="text-center">
          <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mx-auto mb-3">
            <UserGroupIcon className="h-6 w-6 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">45.6K</div>
          <div className="text-sm text-gray-500">Community</div>
        </div>
      </div>
    </div>
  )
}
