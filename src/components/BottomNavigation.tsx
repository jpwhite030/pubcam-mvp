'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  MapIcon,
  EnvelopeIcon,
  HomeIcon,
  StarIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline'

const navigation = [
  { name: 'Home', href: '/', icon: HomeIcon },
  { name: 'Explore', href: '/explore', icon: MagnifyingGlassIcon },
  { name: 'Venues', href: '/venues', icon: BuildingOfficeIcon },
  { name: 'Events', href: '/events', icon: EnvelopeIcon },
]

export default function BottomNavigation() {
  const pathname = usePathname()

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800">
      <div className="grid grid-cols-4 py-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center py-2 px-1 ${
                isActive ? 'text-purple-400' : 'text-gray-400'
              }`}
            >
              <item.icon className="h-6 w-6 mb-1" />
              <span className="text-xs font-medium">{item.name}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
