'use client'

interface StreamPlayerProps {
  streamId: string
}

export default function StreamPlayer({ streamId }: StreamPlayerProps) {
  return (
    <div className="relative w-full h-full bg-gray-900 flex items-center justify-center">
      {/* Video placeholder - in production, this would be a video element or iframe */}
      <div className="text-center text-white">
        <div className="w-24 h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
          </svg>
        </div>
        <p className="text-lg font-semibold">Live Stream</p>
        <p className="text-sm opacity-75">Stream ID: {streamId}</p>
      </div>
      
      {/* Stream controls overlay */}
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button className="bg-black bg-opacity-50 text-white p-2 rounded-lg hover:bg-opacity-75 transition-colors">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.788L4.8 13.4C3.8 12.8 3 11.5 3 10s.8-2.8 1.8-3.4l3.583-3.388A1 1 0 019.383 3.076zM15 8a2 2 0 100 4V8z" clipRule="evenodd" />
            </svg>
          </button>
          <div className="text-white text-sm bg-black bg-opacity-50 px-2 py-1 rounded">
            Volume: 80%
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button className="bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm hover:bg-opacity-75 transition-colors">
            HD
          </button>
          <button className="bg-black bg-opacity-50 text-white p-2 rounded hover:bg-opacity-75 transition-colors">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 4a1 1 0 011-1h4a1 1 0 010 2H6.414l2.293 2.293a1 1 0 01-1.414 1.414L5 6.414V8a1 1 0 01-2 0V4zm9 1a1 1 0 010-2h4a1 1 0 011 1v4a1 1 0 01-2 0V6.414l-2.293 2.293a1 1 0 11-1.414-1.414L13.586 5H12zm-9 7a1 1 0 012 0v1.586l2.293-2.293a1 1 0 111.414 1.414L6.414 15H8a1 1 0 010 2H4a1 1 0 01-1-1v-4zm13-1a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 010-2h1.586l-2.293-2.293a1 1 0 111.414-1.414L15 13.586V12a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
