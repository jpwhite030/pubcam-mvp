'use client'
import { useState, useEffect } from 'react'

export default function ExplorePage() {
  const [message, setMessage] = useState('Initial state')

  useEffect(() => {
    console.log('[SIMPLE TEST] useEffect is running!')
    setMessage('useEffect ran successfully!')
  }, [])

  console.log('[SIMPLE TEST] Component rendering with message:', message)

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <h1 className="text-2xl font-bold text-center mb-4">Simple Test</h1>
      <p className="text-center">{message}</p>
      <p className="text-center text-sm text-gray-400 mt-4">
        Check the browser console and terminal for logs
      </p>
    </div>
  )
}
