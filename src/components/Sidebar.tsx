'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  HomeIcon,
  MagnifyingGlassIcon,
  CalendarIcon,
  FireIcon,
  MapPinIcon,
  ClockIcon,
  BuildingOfficeIcon,
} from '@heroicons/react/24/outline'

const navigation = [
  { name: 'Home', href: '/', icon: HomeIcon },
  { name: 'Explore', href: '/explore', icon: MagnifyingGlassIcon },
  { name: 'Venues', href: '/venues', icon: BuildingOfficeIcon },
  { name: 'Events', href: '/events', icon: CalendarIcon },
]

const categories = [
  { name: 'Trending', href: '/explore?category=trending', icon: FireIcon },
  { name: 'City Cams', href: '/explore?category=cities', icon: BuildingOfficeIcon },
  { name: 'Recent', href: '/explore?category=recent', icon: ClockIcon },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 pt-16">
      <div className="flex flex-col h-full">
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`
                  group flex items-center px-2 py-2 text-sm font-medium rounded-md
                  ${isActive
                    ? 'bg-purple-100 text-purple-900'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }
                `}
              >
                <item.icon
                  className={`
                    mr-3 h-6 w-6 flex-shrink-0
                    ${isActive ? 'text-purple-500' : 'text-gray-400 group-hover:text-gray-500'}
                  `}
                />
                {item.name}
              </Link>
            )
          })}

          <div className="pt-6">
            <h3 className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Categories
            </h3>
            <div className="mt-2 space-y-1">
              {categories.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="group flex items-center px-2 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-50 hover:text-gray-900"
                >
                  <item.icon className="mr-3 h-5 w-5 flex-shrink-0 text-gray-400 group-hover:text-gray-500" />
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg p-4 text-white">
            <h4 className="text-sm font-semibold">Go Premium</h4>
            <p className="text-xs mt-1 opacity-90">
              Get access to HD streams and exclusive content
            </p>
            <button className="mt-2 bg-white text-purple-600 text-xs font-semibold px-3 py-1 rounded">
              Upgrade
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
