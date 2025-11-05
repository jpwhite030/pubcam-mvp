'use client'

import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import {
  UserCircleIcon,
  BellIcon,
  SunIcon,
  MoonIcon,
} from '@heroicons/react/24/outline'
import { useTheme } from '@/contexts/ThemeContext'
import { useAuth } from '@/lib/auth'
import { HeartIcon, Cog6ToothIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline'

export default function Header() {
  const [showUserMenu, setShowUserMenu] = useState(false)
  const { theme, toggleTheme } = useTheme()
  const { user, loading, logout } = useAuth()
  const menuRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 sticky top-0 z-50 transition-colors">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Navigation */}
          <nav className="flex items-center space-x-8">
            <Link href="/" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium transition-colors">
              Home
            </Link>
            <Link href="/explore" data-onboarding="explore-tab" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium transition-colors">
              Explore
            </Link>
            <Link href="/venues" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium transition-colors">
              Venues
            </Link>
            <Link href="/events" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium transition-colors">
              Events
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center space-x-4">
            
            {/* Theme Toggle */}
            <button 
              onClick={toggleTheme}
              className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <MoonIcon className="h-6 w-6" />
              ) : (
                <SunIcon className="h-6 w-6" />
              )}
            </button>
            
            {/* User Authentication */}
            {user ? (
              <div className="relative" ref={menuRef}>
                <div className="flex items-center space-x-4">
                  <button className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                    <BellIcon className="h-6 w-6" />
                  </button>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden sm:block text-sm font-medium">
                      {user.name}
                    </span>
                  </button>
                </div>

                {/* User Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                    {/* User Info */}
                    <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                    </div>

                    {/* Manage Account */}
                    <div className="px-2 py-1">
                      <Link
                        href="/profile"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <Cog6ToothIcon className="h-5 w-5 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Manage Account</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Edit profile and settings</p>
                        </div>
                      </Link>
                    </div>

                    {/* Favorites Section */}
                    <div className="px-2 py-1">
                      <Link
                        href="/favorites"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <div className="flex items-center space-x-2">
                          <HeartIcon className="h-5 w-5 text-red-500" />
                          <div className="w-4 h-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded flex items-center justify-center">
                            <span className="text-white font-bold text-xs">PC</span>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">My Favorites</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {user.favorites?.length || 0} saved venue{(user.favorites?.length || 0) !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </Link>
                    </div>

                    {/* Sign Out */}
                    <div className="px-2 py-1 border-t border-gray-200 dark:border-gray-700 mt-1">
                      <button
                        onClick={async () => {
                          try {
                            await logout()
                            setShowUserMenu(false)
                          } catch (error) {
                            console.error('Logout error:', error)
                          }
                        }}
                        className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors w-full text-left"
                      >
                        <ArrowRightOnRectangleIcon className="h-5 w-5 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Sign Out</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Sign out of your account</p>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                <UserCircleIcon className="h-5 w-5" />
                <span className="hidden sm:block">Sign In</span>
              </Link>
            )}


          </div>
        </div>
      </div>
    </header>
  )
}
