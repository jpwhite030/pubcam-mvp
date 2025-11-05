import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import Header from '@/components/Header'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { NotificationProvider } from '@/lib/notifications'
import { AuthProvider } from '@/lib/auth'
import { OnboardingProvider } from '@/contexts/OnboardingContext'
import { OnboardingWrapper } from '@/components/OnboardingTooltip'
import Script from 'next/script'
import PushNotificationManager from '@/components/PushNotificationManager'
import PWAInstallPrompt, { IOSInstallPrompt } from '@/components/PWAInstallPrompt'
import NotificationTest from '@/components/NotificationTest'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'PubCam - Live Public Camera Streams',
  description: 'Discover live public camera streams from around the world. Watch events, explore locations, and connect with live streams.',
  keywords: 'live streams, webcams, public cameras, events, real-time',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'PubCam',
  },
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
        <Script
          src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`}
          strategy="beforeInteractive"
        />
        <Script id="register-sw" strategy="afterInteractive">
          {`
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', function() {
                navigator.serviceWorker.register('/sw.js')
                  .then(function(registration) {
                    console.log('[PWA] ServiceWorker registration successful: ', registration.scope);
                  })
                  .catch(function(err) {
                    console.log('[PWA] ServiceWorker registration failed: ', err);
                  });
              });
            }
          `}
        </Script>
        <AuthProvider>
          <ThemeProvider>
            <NotificationProvider>
              <OnboardingProvider>
                <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
                  <Header />
                  <main>
                    {children}
                  </main>
                  <PushNotificationManager />
                  <PWAInstallPrompt />
                  <IOSInstallPrompt />
                  <NotificationTest />
                  <OnboardingWrapper />
                </div>
              </OnboardingProvider>
            </NotificationProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
