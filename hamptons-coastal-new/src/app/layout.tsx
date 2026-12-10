import type { Metadata } from 'next'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import JsonLd from '@/components/JsonLd'
import { siteGraphJsonLd } from '@/lib/schema'
import { fetchListings } from '@/lib/api'
import AppStoreBottomBar from '@/components/app-promo/AppStoreBottomBar'
import SmartAppBannerArgument from '@/components/app-promo/SmartAppBannerArgument'

export const metadata: Metadata = {
  metadataBase: new URL('https://hamptonscoastal.com'),
  title: {
    default: 'Hamptons Coastal | Luxury Real Estate Intelligence',
    template: '%s | Hamptons Coastal',
  },
  description: 'Luxury real estate news and market intelligence across the Hamptons.',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://hamptonscoastal.com',
    siteName: 'Hamptons Coastal',
    title: 'Hamptons Coastal | Luxury Real Estate Intelligence',
    description: 'Luxury real estate news and market intelligence across the Hamptons.',
    images: [{
      url: 'https://hamptonscoastal.com/og-share.png',
      width: 1200,
      height: 630,
    }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@hamptonscoastal',
    images: ['https://hamptonscoastal.com/og-share.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
  // iOS Safari Smart App Banner for the Hamptons Coastal app. Shared listing pages set their own
  // tag with the listing address as app-argument; SmartAppBannerArgument drops this one there.
  itunes: { appId: '6759401604' },
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // The Listings link only appears when there is something to show.
  const showListings = (await fetchListings({ limit: 1 })).length > 0

  return (
    <html lang="en">
      <body>
        <JsonLd data={siteGraphJsonLd()} />
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:bg-ink focus:px-4 focus:py-2 focus:text-snow"
        >
          Skip to content
        </a>
        <Header showListings={showListings} />
        <main id="content" className="min-h-screen">
          {children}
        </main>
        <Footer showListings={showListings} />
        <AppStoreBottomBar />
        <SmartAppBannerArgument />
      </body>
    </html>
  )
}
