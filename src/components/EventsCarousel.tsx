'use client'

import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
import { type Event } from '@/lib/database'

interface EventsCarouselProps {
  events: Event[]
}

export default function EventsCarousel({ events }: EventsCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  const itemsPerView = 3
  const totalSlides = Math.ceil(events.length / itemsPerView)

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides)
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides)
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  const getVisibleEvents = () => {
    const startIndex = currentIndex * itemsPerView
    return events.slice(startIndex, startIndex + itemsPerView)
  }

  if (events.length === 0) {
    return null
  }

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Up coming events</h3>
        
        {/* Navigation arrows */}
        {totalSlides > 1 && (
          <div className="flex items-center space-x-2">
            <button
              onClick={prevSlide}
              className="p-1.5 rounded-full bg-gray-800 hover:bg-gray-700 border border-gray-600 transition-colors"
              disabled={events.length <= itemsPerView}
            >
              <ChevronLeftIcon className="h-4 w-4 text-white" />
            </button>
            <button
              onClick={nextSlide}
              className="p-1.5 rounded-full bg-gray-800 hover:bg-gray-700 border border-gray-600 transition-colors"
              disabled={events.length <= itemsPerView}
            >
              <ChevronRightIcon className="h-4 w-4 text-white" />
            </button>
          </div>
        )}
      </div>

      {/* Carousel Container */}
      <div className="relative overflow-hidden">
        <div 
          className="flex transition-transform duration-300 ease-in-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {Array.from({ length: totalSlides }).map((_, slideIndex) => (
            <div key={slideIndex} className="w-full flex-shrink-0">
              <div className="flex justify-between px-2">
                {events
                  .slice(slideIndex * itemsPerView, (slideIndex + 1) * itemsPerView)
                  .map((event) => (
                    <div key={event.id} className="flex flex-col items-center">
                      <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center mb-2 cursor-pointer hover:scale-105 transition-transform shadow-lg">
                        <span className="text-white text-xs font-bold text-center leading-tight px-1">
                          {event.title}
                        </span>
                      </div>
                      <span className="text-xs text-gray-400 text-center">
                        {new Date(event.date).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </span>
                    </div>
                  ))}
                {/* Fill empty slots if needed */}
                {Array.from({ 
                  length: itemsPerView - events.slice(slideIndex * itemsPerView, (slideIndex + 1) * itemsPerView).length 
                }).map((_, emptyIndex) => (
                  <div key={`empty-${emptyIndex}`} className="flex flex-col items-center">
                    <div className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-700 flex items-center justify-center mb-2 opacity-50">
                      <span className="text-gray-600 text-xs">Coming Soon</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dot Indicators */}
      {totalSlides > 1 && (
        <div className="flex justify-center mt-4 space-x-2">
          {Array.from({ length: totalSlides }).map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentIndex 
                  ? 'bg-purple-500' 
                  : 'bg-gray-600 hover:bg-gray-500'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
