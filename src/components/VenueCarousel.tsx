'use client'

import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'

interface CarouselItem {
  name: string
  count: number
  icon: string
}

interface VenueCarouselProps {
  venues: CarouselItem[]
}

export default function VenueCarousel({ venues }: VenueCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const itemsPerPage = 3
  const totalPages = Math.ceil(venues.length / itemsPerPage)

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % totalPages)
  }

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + totalPages) % totalPages)
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  return (
    <div className="relative">
      {/* Carousel Container */}
      <div className="overflow-hidden">
        <div 
          className="flex transition-transform duration-700 ease-in-out"
          style={{
            transform: `translateX(-${currentIndex * 100}%)`,
          }}
        >
          {Array.from({ length: totalPages }).map((_, pageIndex) => (
            <div
              key={pageIndex}
              className="w-full flex-shrink-0"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {venues
                  .slice(pageIndex * itemsPerPage, (pageIndex + 1) * itemsPerPage)
                  .map((venue, index) => (
            <Link
                key={`${venue.name}-${pageIndex}-${index}`}
                href={`/explore?venue=${venue.name.toLowerCase()}`}
                className="group"
              >
                <div className="bg-white dark:bg-gray-700 rounded-xl shadow-md overflow-hidden hover:shadow-xl hover:-translate-y-2 transition-all duration-300 transform">
                <div className="relative aspect-video bg-gray-200 dark:bg-gray-600">
                  {/* Venue logo placeholder */}
                  <div className="w-full h-full bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 flex items-center justify-center">
                    <div className="text-white text-center">
                      <div className="text-6xl mb-3">{venue.icon}</div>
                      <p className="text-lg font-semibold">Venue Logo</p>
                    </div>
                  </div>
                  
                  <div className="absolute top-3 left-3">
                    <span className="bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
                      NEW
                    </span>
                  </div>
                  
                  <div className="absolute top-3 right-3 bg-black bg-opacity-50 text-white px-2 py-1 rounded">
                    <span className="text-xs">{venue.count} locations</span>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="mb-2">
                    <span className="inline-block bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300 text-xs font-semibold px-3 py-1 rounded-full transition-colors">
                      Venue
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                    {venue.name}
                  </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm transition-colors">Discover new locations</p>
                    <p className="text-green-600 dark:text-green-400 text-sm font-medium mt-1">Recently added</p>
                  </div>
                </div>
              </Link>
            ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      {totalPages > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 bg-white dark:bg-gray-800 shadow-lg rounded-full p-3 hover:bg-gray-50 dark:hover:bg-gray-700 hover:shadow-xl hover:scale-110 transition-all duration-300 z-10 opacity-80 hover:opacity-100"
            aria-label="Previous venues"
          >
            <ChevronLeftIcon className="h-6 w-6 text-gray-600 dark:text-gray-300 transition-transform duration-200 hover:-translate-x-1" />
          </button>
          
          <button
            onClick={nextSlide}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-white dark:bg-gray-800 shadow-lg rounded-full p-3 hover:bg-gray-50 dark:hover:bg-gray-700 hover:shadow-xl hover:scale-110 transition-all duration-300 z-10 opacity-80 hover:opacity-100"
            aria-label="Next venues"
          >
            <ChevronRightIcon className="h-6 w-6 text-gray-600 dark:text-gray-300 transition-transform duration-200 hover:translate-x-1" />
          </button>
        </>
      )}

      {/* Dots Indicator */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-8 space-x-2">
          {Array.from({ length: totalPages }).map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`rounded-full transition-all duration-300 transform hover:scale-125 ${
                index === currentIndex
                  ? 'w-8 h-3 bg-purple-600 shadow-lg'
                  : 'w-3 h-3 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500 hover:shadow-md'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
