'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'

interface Venue {
  id: string
  name: string
  address?: string
  type?: string
  rating?: number
  tags?: string[]
  latitude?: number
  longitude?: number
  lat?: number
  lng?: number
  imageUrl?: string
  img?: string
  description?: string
  phoneNumber?: string
  contact?: string
  website?: string
  openingHours?: string
}

interface MapComponentProps {
  venues: Venue[]
  height?: string
}

// Dynamic import for the actual map implementation
const LeafletMap = dynamic(
  () => import('./MapView'),
  {
    ssr: false,
    loading: () => (
      <div className="bg-gray-800 rounded-lg p-4 mb-6 flex items-center justify-center" style={{ height: '400px' }}>
        <div className="text-white">Loading map...</div>
      </div>
    )
  }
)

export default function MapComponent({ venues, height = '400px' }: MapComponentProps) {
  return <LeafletMap venues={venues} height={height} />
}
