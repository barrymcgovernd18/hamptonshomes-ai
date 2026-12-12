import type { Metadata } from 'next'
import PageHeader from '@/components/PageHeader'
import AppStoreQrBlock from '@/components/app-promo/AppStoreQrBlock'

export const metadata: Metadata = {
  alternates: { canonical: '/download' },
  title: 'Download the App',
  description: 'Download the Hamptons Coastal app for iPhone. Listings, the Daily Brief, market news, reports, comps and parcels.',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://hamptonscoastal.com/download',
    siteName: 'Hamptons Coastal',
    title: 'Hamptons Coastal',
    description: 'Download the Hamptons Coastal app for iPhone. Listings, the Daily Brief, market news, reports, comps and parcels.',
    images: [{
      url: 'https://hamptonscoastal.com/og-hc-logo-v2.png',
      width: 2400,
      height: 1260,
      alt: 'Hamptons Coastal',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@hamptonscoastal',
    title: 'Hamptons Coastal',
    description: 'Download the Hamptons Coastal app for iPhone. Listings, the Daily Brief, market news, reports, comps and parcels.',
    images: ['https://hamptonscoastal.com/og-hc-logo-v2.png'],
  },
}

export default function DownloadPage() {
  return (
    <>
    <PageHeader title="Market intelligence, anywhere." />
    <div className="px-6 py-16 lg:py-24">
      <div className="max-w-4xl mx-auto text-center">
        <p className="text-snow/70 text-lg max-w-2xl mx-auto mb-12 leading-relaxed">
          AI-powered property valuations, interactive parcel maps, market reports, and breaking 
          news across the Hamptons. All in one app.
        </p>

        {/* App Store badge, with a QR code on desktop */}
        <div className="mb-16 flex justify-center">
          <AppStoreQrBlock align="center" />
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left max-w-3xl mx-auto">
          {[
            {
              title: 'Breaking News',
              desc: 'Daily editorial coverage of notable transactions, market shifts, and development news across the Hamptons.',
            },
            {
              title: 'Market Reports',
              desc: 'Data-driven insights with charts, pricing trends, and year-over-year analysis. Know where the market is heading.',
            },
            {
              title: 'AI Property Intelligence',
              desc: 'Enter any property and get AI-powered comparable sales analysis and estimated valuations based on real transaction data.',
            },
            {
              title: 'Parcel Maps',
              desc: 'Interactive maps with owner information, parcel boundaries, flood zones, and wetlands. The data professionals need.',
            },
            {
              title: 'Featured Listings',
              desc: 'Curated luxury listings submitted by verified agents across the Hamptons.',
            },
            {
              title: 'Agent Tools',
              desc: 'Agents can sign in to share listings and market pages with their name and brokerage on the card.',
            },
          ].map((feature, i) => (
            <div key={i} className="bg-panel border border-rule p-6">
              <h3 className="font-serif text-lg text-snow mb-2">{feature.title}</h3>
              <p className="text-snow/60 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* Price */}
        <div className="mt-24">
          <h2 className="font-serif text-3xl text-snow mb-4">Free</h2>
          <p className="text-snow/60 max-w-xl mx-auto leading-relaxed">
            The app is free to download and free to use. Browse reports and parcels without an account,
            or make a free account to save items and set street alerts.
          </p>
        </div>
      </div>
    </div>
    </>
  )
}
