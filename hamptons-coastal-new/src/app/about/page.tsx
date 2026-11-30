import type { Metadata } from 'next'
import PageHeader from '@/components/PageHeader'

export const metadata: Metadata = {
  title: 'About',
  description: 'About Hamptons Coastal, the luxury real estate intelligence platform.',
}

export default function AboutPage() {
  return (
    <>
    <PageHeader title="Hamptons Coastal" />
    <div className="px-6 py-16 lg:py-24">
      <div className="max-w-3xl mx-auto">

        <div className="space-y-6 text-snow/80 text-lg leading-relaxed">
          <p>
            Hamptons Coastal is a luxury real estate intelligence platform covering four of 
            America&apos;s most exclusive markets: the Hamptons, Palm Beach, Miami, and Aspen.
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

          <h2 className="font-serif text-2xl text-snow mt-12 mb-4">Our Markets</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { name: 'The Hamptons', desc: 'The epicenter of East Coast luxury. From oceanfront estates in Sagaponack to historic villages in Sag Harbor, we cover the full spectrum of Hamptons real estate.' },
              { name: 'Palm Beach', desc: 'Where old money meets new development. From Palm Beach Island estates to West Palm Beach\'s booming waterfront condo market.' },
              { name: 'Miami', desc: 'South Florida\'s dynamic luxury market. Waterfront condos, single-family estates, and the development pipeline reshaping the skyline.' },
              { name: 'Aspen', desc: 'The mountain market with coastal-level pricing. Ski-in properties, ranch estates, and the transactions that define Rocky Mountain luxury.' },
            ].map((market) => (
              <div key={market.name} className="bg-panel p-6 border border-rule">
                <h3 className="font-serif text-xl text-snow mb-2">{market.name}</h3>
                <p className="text-snow/70 text-sm leading-relaxed">{market.desc}</p>
              </div>
            ))}
          </div>

          <h2 className="font-serif text-2xl text-snow mt-12 mb-4">Leadership</h2>
          <p>
            Oceanfront and waterfront coverage is led by{' '}
            <a href="/about/barry-mcgovern" className="link text-snow">
              Barry McGovern
            </a>
            , licensed real estate salesperson with Hedgerow Exclusive Properties (Sag Harbor /
            Bridgehampton).
          </p>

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
