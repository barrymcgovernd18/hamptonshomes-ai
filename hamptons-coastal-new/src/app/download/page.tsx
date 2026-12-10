import type { Metadata } from 'next'
import { APP_STORE_URL } from '@/lib/app-store'
import PageHeader from '@/components/PageHeader'

export const metadata: Metadata = {
  title: 'Download the App',
  description: 'Download the Hamptons Coastal app for iOS. Market intelligence, anywhere.',
}

export default function DownloadPage() {
  return (
    <>
    <PageHeader title="Market intelligence, anywhere." />
    <div className="px-6 py-16 lg:py-24">
      <div className="max-w-4xl mx-auto text-center">
        <p className="text-snow/70 text-lg max-w-2xl mx-auto mb-12 leading-relaxed">
          AI-powered property valuations, interactive parcel maps, market reports, and breaking 
          news across the Hamptons, Palm Beach, Miami, and Aspen. All in one app.
        </p>

        {/* App Store Button */}
        <div className="mb-16">
          <a 
            href={APP_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block button"
          >
            Download on the App Store
          </a>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left max-w-3xl mx-auto">
          {[
            {
              title: 'Breaking News',
              desc: 'Daily editorial coverage of notable transactions, market shifts, and development news across all four markets.',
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
              desc: 'Curated luxury listings submitted by verified agents across all four markets.',
            },
            {
              title: 'Agent Tools',
              desc: 'Pro and Elite tiers give agents featured listing placements, article credits, and priority support.',
            },
          ].map((feature, i) => (
            <div key={i} className="bg-panel border border-rule p-6">
              <h3 className="font-serif text-lg text-snow mb-2">{feature.title}</h3>
              <p className="text-snow/60 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* Pricing */}
        <div className="mt-24">
          <h2 className="font-serif text-3xl text-snow mb-4">Simple pricing</h2>
          <p className="text-snow/60 mb-12">Free to browse. Subscribe for the full experience.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-panel border border-rule p-8 text-left">
              <h3 className="text-snow/70 text-base italic mb-2">Free</h3>
              <p className="text-snow font-serif text-3xl mb-4">$0</p>
              <ul className="space-y-3 text-snow/60 text-sm">
                <li>Browse listings</li>
                <li>Read headlines</li>
                <li>Basic market overview</li>
              </ul>
            </div>

            <div className="bg-panel border border-snow p-8 text-left relative">
              <div className="absolute -top-3 left-8 bg-snow text-night text-xs px-3 py-1">
                Popular
              </div>
              <h3 className="text-snow text-base italic mb-2">Premium</h3>
              <p className="text-snow font-serif text-3xl mb-1">$19.99</p>
              <p className="text-snow/60 text-xs mb-4">per month</p>
              <ul className="space-y-3 text-snow/70 text-sm">
                <li>Full article access</li>
                <li>Market reports</li>
                <li>AI property valuations</li>
                <li>Parcel maps</li>
                <li>7-day free trial</li>
              </ul>
            </div>

            <div className="bg-panel border border-rule p-8 text-left">
              <h3 className="text-snow/70 text-base italic mb-2">Agent Tiers</h3>
              <p className="text-snow font-serif text-3xl mb-1">$19.99+</p>
              <p className="text-snow/60 text-xs mb-4">per month</p>
              <ul className="space-y-3 text-snow/60 text-sm">
                <li>Everything in Premium</li>
                <li>Featured listings</li>
                <li>Article credits</li>
                <li>Priority support</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}
