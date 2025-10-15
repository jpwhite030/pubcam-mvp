import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import Header from '@/components/Header'
import { AuthProvider } from '@/lib/auth'
import { ThemeProvider } from '@/contexts/ThemeContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'PubCam - Live Public Camera Streams',
  description: 'Discover live public camera streams from around the world. Watch events, explore locations, and connect with live streams.',
  keywords: 'live streams, webcams, public cameras, events, real-time',
  viewport: 'width=device-width, initial-scale=1',
  openGraph: {
    title: 'PubCam - Live Public Camera Streams',
    description: 'Discover live public camera streams from around the world.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ThemeProvider>
          <AuthProvider>
            <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
              <Header />
              <main>
                {children}
              </main>
            </div>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
