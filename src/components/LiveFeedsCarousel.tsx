'use client'
import { useState, useEffect } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, PlayIcon, PauseIcon } from '@heroicons/react/24/outline'

interface LiveFeed {
  id: string
  title: string
  description: string
  streamUrl: string
  thumbnailUrl: string
  isLive: boolean
  viewerCount?: number
  cameraLocation: string
}

interface LiveFeedsCarouselProps {
  venueName: string
  venueId: string
}

// Sample live feeds for Illawarra Hotel
const ILLAWARRA_HOTEL_FEEDS: LiveFeed[] = [
  {
    id: 'illawarra-main-bar',
    title: 'Main Bar Area',
    description: 'Live view of the main bar and seating area',
    streamUrl: 'https://sample-stream-1.com/live',
    thumbnailUrl: '/api/placeholder/400/300?text=Main+Bar+Live',
    isLive: true,
    viewerCount: 23,
    cameraLocation: 'Main Bar'
  },
  {
    id: 'illawarra-beer-garden',
    title: 'Beer Garden',
    description: 'Outdoor beer garden and dining area',
    streamUrl: 'https://sample-stream-2.com/live',
    thumbnailUrl: '/api/placeholder/400/300?text=Beer+Garden+Live',
    isLive: true,
    viewerCount: 15,
    cameraLocation: 'Beer Garden'
  },
  {
    id: 'illawarra-sports-bar',
    title: 'Sports Bar',
    description: 'Sports viewing area with big screens',
    streamUrl: 'https://sample-stream-3.com/live',
    thumbnailUrl: '/api/placeholder/400/300?text=Sports+Bar+Live',
    isLive: false,
    viewerCount: 0,
    cameraLocation: 'Sports Bar'
  },
  {
    id: 'illawarra-entrance',
    title: 'Main Entrance',
    description: 'Front entrance and street view',
    streamUrl: 'https://sample-stream-4.com/live',
    thumbnailUrl: '/api/placeholder/400/300?text=Entrance+Live',
    isLive: true,
    viewerCount: 8,
    cameraLocation: 'Main Entrance'
  }
]

export default function LiveFeedsCarousel({ venueName, venueId }: LiveFeedsCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [feeds, setFeeds] = useState<LiveFeed[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFeed, setSelectedFeed] = useState<LiveFeed | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    // Only show live feeds for Illawarra Hotel
    if (venueName === 'The Illawarra Hotel' || venueId === 'fallback-1') {
      setFeeds(ILLAWARRA_HOTEL_FEEDS)
    } else {
      setFeeds([])
    }
    setLoading(false)
  }, [venueName, venueId])

  // Auto-advance carousel every 5 seconds
  useEffect(() => {
    if (feeds.length <= 1) return
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % feeds.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [feeds.length])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % feeds.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + feeds.length) % feeds.length)
  }

  const openFeedModal = (feed: LiveFeed) => {
    setSelectedFeed(feed)
    setIsPlaying(false)
  }

  const closeFeedModal = () => {
    setSelectedFeed(null)
    setIsPlaying(false)
  }

  const togglePlayback = () => {
    setIsPlaying(!isPlaying)
  }

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-6 bg-gray-700 rounded w-48 mb-4"></div>
        <div className="h-64 bg-gray-700 rounded-lg"></div>
      </div>
    )
  }

  if (feeds.length === 0) {
    return null // Don't show carousel for venues without live feeds
  }

  return (
    <>
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Live Feeds</h2>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-400">
              {feeds.filter(f => f.isLive).length} camera{feeds.filter(f => f.isLive).length !== 1 ? 's' : ''} live
            </span>
          </div>
        </div>

        <div className="relative bg-gray-900 rounded-lg overflow-hidden border border-gray-800">
          {/* Main Carousel */}
          <div className="relative h-64 md:h-80">
            <div 
              className="flex h-full transition-transform duration-300 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {feeds.map((feed) => (
                <div key={feed.id} className="flex-shrink-0 w-full h-full relative">
                  {/* Feed Image/Thumbnail */}
                  <div className="w-full h-full bg-gray-800 flex items-center justify-center relative overflow-hidden">
                    <img 
                      src={feed.thumbnailUrl}
                      alt={feed.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // Fallback to gradient background
                        const target = e.currentTarget;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent) {
                          parent.className += ' bg-gradient-to-br from-blue-600 to-purple-600';
                          const fallback = document.createElement('div');
                          fallback.className = 'flex items-center justify-center w-full h-full text-white text-6xl opacity-60';
                          fallback.innerHTML = '📹';
                          parent.appendChild(fallback);
                        }
                      }}
                    />
                    
                    {/* Live Badge */}
                    {feed.isLive && (
                      <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1">
                        <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                        <span>LIVE</span>
                      </div>
                    )}

                    {/* Viewer Count */}
                    {feed.viewerCount !== undefined && feed.viewerCount > 0 && (
                      <div className="absolute top-4 right-4 bg-black/50 text-white px-2 py-1 rounded text-sm">
                        👁 {feed.viewerCount}
                      </div>
                    )}

                    {/* Play Button Overlay */}
                    <button
                      onClick={() => openFeedModal(feed)}
                      className="absolute inset-0 bg-black/30 hover:bg-black/50 transition-colors flex items-center justify-center group"
                    >
                      <div className="bg-white/90 rounded-full p-4 group-hover:bg-white group-hover:scale-110 transition-all">
                        <PlayIcon className="h-8 w-8 text-black ml-1" />
                      </div>
                    </button>
                  </div>

                  {/* Feed Info Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                    <h3 className="font-bold text-white text-lg">{feed.title}</h3>
                    <p className="text-gray-300 text-sm">{feed.description}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-400">📍 {feed.cameraLocation}</span>
                      <span className="text-xs text-gray-400">
                        {feed.isLive ? 'Live Now' : 'Offline'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Arrows */}
          {feeds.length > 1 && (
            <>
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors z-10"
              >
                <ChevronLeftIcon className="h-6 w-6" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors z-10"
              >
                <ChevronRightIcon className="h-6 w-6" />
              </button>
            </>
          )}

          {/* Slide Indicators */}
          {feeds.length > 1 && (
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
              {feeds.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentSlide ? 'bg-white' : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Feed Grid (Thumbnails) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
          {feeds.map((feed, index) => (
            <button
              key={feed.id}
              onClick={() => setCurrentSlide(index)}
              className={`relative bg-gray-800 rounded-lg overflow-hidden aspect-video border-2 transition-colors ${
                index === currentSlide ? 'border-purple-500' : 'border-transparent hover:border-gray-600'
              }`}
            >
              <img 
                src={feed.thumbnailUrl}
                alt={feed.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.currentTarget;
                  target.style.display = 'none';
                }}
              />
              {feed.isLive && (
                <div className="absolute top-1 left-1 bg-red-600 text-white px-1 py-0.5 rounded text-xs">
                  LIVE
                </div>
              )}
              <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-1">
                <p className="text-white text-xs truncate">{feed.title}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Full Screen Feed Modal */}
      {selectedFeed && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <div>
                <h3 className="text-xl font-bold text-white">{selectedFeed.title}</h3>
                <p className="text-gray-400 text-sm">{selectedFeed.description}</p>
              </div>
              <button
                onClick={closeFeedModal}
                className="text-gray-400 hover:text-white p-2"
              >
                ✕
              </button>
            </div>

            {/* Video Area */}
            <div className="relative bg-black aspect-video">
              {isPlaying ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-6xl mb-4">📹</div>
                    <p className="text-xl mb-2">Live Stream Active</p>
                    <p className="text-gray-400">Streaming from {selectedFeed.cameraLocation}</p>
                    {selectedFeed.viewerCount && (
                      <p className="text-sm text-gray-500 mt-2">👁 {selectedFeed.viewerCount} viewers</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <button
                    onClick={togglePlayback}
                    className="bg-white/90 hover:bg-white rounded-full p-6 transition-colors"
                  >
                    <PlayIcon className="h-12 w-12 text-black ml-1" />
                  </button>
                </div>
              )}

              {/* Live Badge */}
              {selectedFeed.isLive && (
                <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  <span>LIVE</span>
                </div>
              )}
            </div>

            {/* Modal Controls */}
            <div className="p-4 border-t border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={togglePlayback}
                    className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    {isPlaying ? (
                      <>
                        <PauseIcon className="h-4 w-4" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <PlayIcon className="h-4 w-4" />
                        <span>Play</span>
                      </>
                    )}
                  </button>
                  <span className="text-gray-400 text-sm">📍 {selectedFeed.cameraLocation}</span>
                </div>
                {selectedFeed.viewerCount !== undefined && (
                  <span className="text-gray-400 text-sm">👁 {selectedFeed.viewerCount} viewers</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
