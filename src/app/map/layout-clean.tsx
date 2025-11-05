import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Map - Find Venues Near You',
  description: 'Interactive map showing all venues with their exact locations. Click on markers to view detailed venue information.',
}

export default function MapLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
