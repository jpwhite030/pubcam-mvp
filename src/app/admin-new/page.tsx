'use client'

import { useState } from 'react'
import { migrateData } from '@/lib/migrate-data'

export default function AdminPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleMigrate = async () => {
    setIsLoading(true)
    setError(null)
    setResult(null)

    try {
      const migrationResult = await migrateData()
      setResult(migrationResult)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Migration failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Admin Panel</h1>
        
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Database Migration</h2>
          <p className="text-gray-300 mb-4">
            This will populate your Firebase database with sample venues and events data.
          </p>
          
          <button
            onClick={handleMigrate}
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            {isLoading ? 'Migrating...' : 'Run Migration'}
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="bg-green-900 border border-green-700 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-green-100 mb-2">Migration Success!</h3>
            <pre className="text-green-200 text-sm overflow-x-auto">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-900 border border-red-700 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-red-100 mb-2">Migration Error</h3>
            <p className="text-red-200">{error}</p>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Setup Instructions</h3>
          <div className="space-y-4 text-gray-300">
            <div>
              <h4 className="font-medium text-white">1. Firebase Configuration</h4>
              <p>Make sure your Firebase project credentials are set in <code className="bg-gray-700 px-1 rounded">.env.local</code></p>
            </div>
            <div>
              <h4 className="font-medium text-white">2. Run Migration</h4>
              <p>Click "Run Migration" to populate your database with sample data</p>
            </div>
            <div>
              <h4 className="font-medium text-white">3. Test Authentication</h4>
              <p>Go to the login page and create a test account</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
