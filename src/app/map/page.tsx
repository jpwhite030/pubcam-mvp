'use client'

import dynamic from 'next/dynamic'

// Dynamic import with no SSR to avoid window/document issues with Leaflet
const MapComponent = dynamic(() => import('./MapComponent'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
      <div className="text-white text-xl">Loading map...</div>
    </div>
  )
})

export default function MapPage() {
  return <MapComponent />
}


