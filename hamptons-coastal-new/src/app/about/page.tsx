import type { Metadata } from 'next'
import PageHeader from '@/components/PageHeader'
import { MARKETS } from '@/lib/supabase'

export const metadata: Metadata = {
  alternates: { canonical: '/about' },
  title: 'About the Free Hamptons Real Estate App',
  description: 'About Hamptons Coastal: a free Hamptons real estate app and website with a Daily Brief of new listings, news, the Morning Brief, market reports, AI comps and parcels. Editorial and market intelligence, not a brokerage.',
}

export default function AboutPage() {
  return (
    <>
    <PageHeader title="Hamptons Coastal" />
    <div className="px-6 py-16 lg:py-24">
      <div className="max-w-3xl mx-auto">

        <div className="space-y-6 text-snow/80 text-lg leading-relaxed">
          <p>
            Hamptons Coastal is a luxury real estate intelligence platform covering the Hamptons.
          </p>

          <p>
            We publish original editorial content multiple times per week, covering notable 
            transactions, market analysis, development news, and the lifestyle that defines 
            luxury real estate in each market. Every article is researched and written by our 
            editorial team using verified data from public records, brokerage reports, and 
            industry sources.
          </p>

          <p>
            Our platform also offers tools built for buyers, sellers, agents, and investors: 
            AI-powered comparable sales analysis, interactive parcel maps with owner data and 
            environmental overlays, and data-driven market reports with historical trends.
          </p>

          <div className="border-l-2 border-snow pl-6 my-10">
            <p className="font-serif text-2xl text-snow italic">
              &ldquo;The intelligence you need, in the markets that matter.&rdquo;
            </p>
          </div>

          <h2 className="font-serif text-2xl text-snow mt-12 mb-4">{MARKETS.length === 1 ? 'Our Market' : 'Our Markets'}</h2>
          
          <div className={`grid grid-cols-1 gap-6 ${MARKETS.length > 1 ? 'md:grid-cols-2' : ''}`}>
            {[
              { name: 'The Hamptons', desc: 'The epicenter of East Coast luxury. From oceanfront estates in Sagaponack to historic villages in Sag Harbor, we cover the full spectrum of Hamptons real estate.' },
              { name: 'Palm Beach', desc: 'Where old money meets new development. From Palm Beach Island estates to West Palm Beach\'s booming waterfront condo market.' },
              { name: 'Miami', desc: 'South Florida\'s dynamic luxury market. Waterfront condos, single-family estates, and the development pipeline reshaping the skyline.' },
              { name: 'Aspen', desc: 'The mountain market with coastal-level pricing. Ski-in properties, ranch estates, and the transactions that define Rocky Mountain luxury.' },
            ].filter((market) => MARKETS.some((m) => m.name === market.name)).map((market) => (
              <div key={market.name} className="bg-panel p-6 border border-rule">
                <h3 className="font-serif text-xl text-snow mb-2">{market.name}</h3>
                <p className="text-snow/70 text-sm leading-relaxed">{market.desc}</p>
              </div>
            ))}
          </div>

          <h2 className="font-serif text-2xl text-snow mt-12 mb-4">Contact</h2>
          <p>
            For editorial inquiries, corrections, or partnerships, contact us at{' '}
            <a href="mailto:info@hamptonscoastal.com" className="link text-snow">
              info@hamptonscoastal.com
            </a>.
          </p>
        </div>
      </div>
    </div>
    </>
  )
}
