'use client'

import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
import { StarIcon } from '@heroicons/react/24/solid'
import Link from 'next/link'

interface FavoriteVenue {
  id: number
  name: string
  type: string
  rating: number
  emoji: string
  gradientFrom: string
  gradientTo: string
}

interface FavoritesCarouselProps {
  venues: FavoriteVenue[]
}

export default function FavoritesCarousel({ venues }: FavoritesCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  const itemsPerView = 3 // Show 3 items at a time
  const maxIndex = Math.max(0, venues.length - itemsPerView)

  const goToNext = () => {
    if (isAnimating || currentIndex >= maxIndex) return
    setIsAnimating(true)
    setCurrentIndex(prev => Math.min(prev + 1, maxIndex))
    setTimeout(() => setIsAnimating(false), 300)
  }

  const goToPrevious = () => {
    if (isAnimating || currentIndex <= 0) return
    setIsAnimating(true)
    setCurrentIndex(prev => Math.max(prev - 1, 0))
    setTimeout(() => setIsAnimating(false), 300)
  }

  if (venues.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        <p>No favorite venues yet</p>
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Carousel Container */}
      <div className="overflow-hidden">
        <div 
          className="flex transition-transform duration-300 ease-in-out gap-4"
          style={{ 
            transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
            width: `${(venues.length / itemsPerView) * 100}%`
          }}
        >
          {venues.map((venue) => (
            <div 
              key={venue.id} 
              className="flex-shrink-0"
              style={{ width: `${100 / venues.length}%` }}
            >
              <Link href={`/venue/${venue.id}`} className="group block">
                <div className="relative bg-gray-800 rounded-xl overflow-hidden hover:bg-gray-700 transition-all duration-300 transform hover:scale-105">
                  <div className={`aspect-video bg-gradient-to-br ${venue.gradientFrom} ${venue.gradientTo} flex items-center justify-center`}>
                    <div className="text-center">
                      <div className="text-4xl mb-2">{venue.emoji}</div>
                      <p className="text-sm font-medium capitalize">{venue.type}</p>
                    </div>
                  </div>
                  
                  {/* Venue Info */}
                  <div className="p-3">
                    <h3 className="font-semibold text-white group-hover:text-purple-400 transition-colors text-sm">
                      {venue.name}
                    </h3>
                    <div className="flex items-center mt-1">
                      <StarIcon className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="text-sm text-gray-400 ml-1">{venue.rating}</span>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      {venues.length > itemsPerView && (
        <>
          <button
            onClick={goToPrevious}
            disabled={currentIndex === 0 || isAnimating}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-full shadow-lg transition-all duration-200 hover:scale-110 z-10"
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          
          <button
            onClick={goToNext}
            disabled={currentIndex >= maxIndex || isAnimating}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-full shadow-lg transition-all duration-200 hover:scale-110 z-10"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </>
      )}

      {/* Dots Indicators */}
      {venues.length > itemsPerView && (
        <div className="flex justify-center mt-4 space-x-2">
          {Array.from({ length: maxIndex + 1 }).map((_, index) => (
            <button
              key={index}
              onClick={() => {
                if (!isAnimating) {
                  setIsAnimating(true)
                  setCurrentIndex(index)
                  setTimeout(() => setIsAnimating(false), 300)
                }
              }}
              className={`w-2 h-2 rounded-full transition-all duration-200 ${
                index === currentIndex 
                  ? 'bg-purple-500 w-6' 
                  : 'bg-gray-600 hover:bg-gray-500'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
