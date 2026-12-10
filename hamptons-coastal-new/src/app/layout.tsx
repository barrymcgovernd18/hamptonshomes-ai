import type { Metadata } from 'next'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import JsonLd from '@/components/JsonLd'
import { siteGraphJsonLd } from '@/lib/schema'
import { fetchListings } from '@/lib/api'
import AppPromoProvider from '@/components/app-promo/AppPromoProvider'
import AppPromoBanner from '@/components/app-promo/AppPromoBanner'
import { APP_STORE_URL } from '@/lib/app-store'

export const metadata: Metadata = {
  metadataBase: new URL('https://hamptonscoastal.com'),
  title: {
    default: 'Hamptons Coastal | Luxury Real Estate Intelligence',
    template: '%s | Hamptons Coastal',
  },
  description: 'Luxury real estate news and market intelligence across the Hamptons, Palm Beach, Miami, and Aspen.',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://hamptonscoastal.com',
    siteName: 'Hamptons Coastal',
    title: 'Hamptons Coastal | Luxury Real Estate Intelligence',
    description: 'Luxury real estate news and market intelligence across the Hamptons, Palm Beach, Miami, and Aspen.',
    images: [{
      url: 'https://tfzkenrmzoxrkdntkada.supabase.co/storage/v1/object/public/listing-images/articles/og-hamptons-coastal.jpg',
      width: 1200,
      height: 630,
    }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@hamptonscoastal',
    images: ['https://tfzkenrmzoxrkdntkada.supabase.co/storage/v1/object/public/listing-images/articles/og-hamptons-coastal.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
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
        <AppPromoProvider appStoreUrl={APP_STORE_URL}>
        <AppPromoBanner />
        <Header showListings={showListings} />
        <main id="content" className="min-h-screen">
          {children}
        </main>
        <Footer showListings={showListings} />
        </AppPromoProvider>
      </body>
    </html>
  )
}
