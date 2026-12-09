/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/JsonLd'
import { fetchListingById, formatPrice, type Listing } from '@/lib/api'

// A shared listing link lands here. People who have the iOS app are taken
// straight into it by the universal link (see public/.well-known). Everyone
// else reads this page and can install the free app.
export const revalidate = 300

const APP_ID = '6759401604'
const APP_STORE_URL = `https://apps.apple.com/us/app/hamptons-coastal/id${APP_ID}`
const SITE = 'https://hamptonscoastal.com'

type Props = { params: { id: string } }

// Drop anything that is not a real URL (and never use eastendli.com photos),
// and never show the same photograph twice.
function photosOf(listing: Listing): string[] {
  const all = [listing.imageUrl, ...listing.imageUrls].filter(
    (u): u is string => typeof u === 'string' && /^https?:\/\//i.test(u.trim()) && !/eastendli\.com/i.test(u)
  )
  return Array.from(new Set(all.map((u) => u.trim())))
}

function cleanCopy(text: string): string {
  // House style: no em dashes.
  return text.replace(/\s*[\u2014\u2013]\s*/g, ', ')
}

function humanPeriod(period: string): string {
  const map: Record<string, string> = {
    memorial_to_labor: 'Memorial Day to Labor Day',
    labor_to_memorial: 'Labor Day to Memorial Day',
    month: 'Per month',
    monthly: 'Per month',
  }
  if (map[period]) return map[period]
  const t = period.replace(/_/g, ' ').trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

function facts(l: Listing): string[] {
  const out: string[] = []
  if (l.beds) out.push(`${l.beds} ${l.beds === 1 ? 'bedroom' : 'bedrooms'}`)
  if (l.baths) out.push(`${l.baths} ${l.baths === 1 ? 'bath' : 'baths'}`)
  if (l.sqft) out.push(`${l.sqft.toLocaleString('en-US')} sq ft`)
  if (l.acres) out.push(`${l.acres} ${l.acres === 1 ? 'acre' : 'acres'}`)
  if (l.yearBuilt) out.push(`Built ${l.yearBuilt}`)
  return out
}

function headlinePrice(l: Listing): string {
  return l.listingType === 'rental' ? `From ${formatPrice(Math.min(l.price, ...(l.rentalPricing || []).map((r) => r.price)))}` : formatPrice(l.price)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await fetchListingById(params.id)
  if (!found) return { title: 'Listing not found', robots: { index: false } }
  const { listing, hedgerow, confirmed } = found
  const [street] = listing.address.split(',')
  const price = headlinePrice(listing)
  const title = `${street}, ${listing.village} | ${price}`
  const credit = listing.brokerage ? ` Listed by ${listing.brokerage}.` : ''
  const description = `${[...facts(listing).slice(0, 3)].join(', ')}${facts(listing).length ? ' in ' : ''}${listing.village}.${credit}`
  const url = `${SITE}/listings/${params.id}`
  const photo = photosOf(listing)[0]

  return {
    title,
    description,
    alternates: { canonical: url },
    // Only listings the official Hedgerow site confirms are indexed; any other link still opens.
    robots: hedgerow && confirmed ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: 'website',
      siteName: 'Hamptons Coastal',
      url,
      title,
      description,
      images: photo ? [{ url: photo, alt: `${street}, ${listing.village}` }] : undefined,
    },
    twitter: {
      card: photo ? 'summary_large_image' : 'summary',
      title,
      description,
      images: photo ? [photo] : undefined,
    },
    // iOS Safari shows an "Open" banner when the app is installed, and an install banner when it is not.
    itunes: { appId: APP_ID, appArgument: url },
  }
}

export default async function ListingPage({ params }: Props) {
  const found = await fetchListingById(params.id)
  if (!found) notFound()
  const { listing } = found
  const photos = photosOf(listing)
  const [street, ...rest] = listing.address.split(',')
  const place = rest.join(',').trim()
  const rental = listing.listingType === 'rental'
  const subject = encodeURIComponent(`Listing inquiry: ${listing.address}`)
  const description = cleanCopy(listing.description || '')
  const paragraphs = description.split(/\n{1,}/).filter(Boolean)
  const url = `${SITE}/listings/${params.id}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: `${street}, ${listing.village}`,
    url,
    ...(photos[0] ? { image: photos.slice(0, 6) } : {}),
    description: paragraphs[0] || undefined,
    offers: { '@type': 'Offer', price: listing.price, priceCurrency: 'USD' },
    about: {
      '@type': 'SingleFamilyResidence',
      address: { '@type': 'PostalAddress', streetAddress: street, addressLocality: listing.village, addressRegion: 'NY' },
      ...(listing.beds ? { numberOfBedrooms: listing.beds } : {}),
      ...(listing.baths ? { numberOfBathroomsTotal: listing.baths } : {}),
      ...(listing.sqft ? { floorSize: { '@type': 'QuantitativeValue', value: listing.sqft, unitCode: 'FTK' } } : {}),
    },
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <article className="pt-[4.75rem]">
        {photos[0] && (
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-panel sm:aspect-[16/9] lg:aspect-[21/9]">
            <img src={photos[0]} alt={`${street}, ${listing.village}`} className="absolute inset-0 h-full w-full object-cover" />
          </div>
        )}

        <div className="mx-auto max-w-page px-6 py-12 lg:px-12 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-20">
            <div>
              <p className="label text-snow/55">
                {listing.village}
                {rental ? ', for rent' : ''}
                {listing.inContract && <span className="ml-4 border border-current px-2 py-1">In contract</span>}
              </p>
              <h1 className="title-1 mt-4">{street}</h1>
              {place && <p className="meta mt-2">{place}</p>}

              <p className="display-2 mt-8">{headlinePrice(listing)}</p>
              {facts(listing).length > 0 && <p className="lede mt-4 text-snow/70">{facts(listing).join(', ')}</p>}

              <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:hidden">
                <a href={APP_STORE_URL} className="button text-center">
                  Get the free app
                </a>
                <a
                  href={`mailto:info@hamptonscoastal.com?subject=${subject}`}
                  className="border border-rule px-9 py-[1.125rem] text-center text-[0.75rem] uppercase tracking-[0.2em] text-snow transition-colors hover:bg-ink"
                >
                  Ask about this property
                </a>
              </div>

              {rental && listing.rentalPricing && (
                <dl className="mt-10 border-t border-rule">
                  {listing.rentalPricing.map((r) => (
                    <div key={r.period} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-rule py-4">
                      <dt className="text-snow/70">{humanPeriod(r.period)}</dt>
                      <dd className="title-2">{formatPrice(r.price)}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {paragraphs.length > 0 && (
                <div className="mt-12 max-w-prose space-y-6 text-[1.125rem] leading-[1.85] text-snow/80">
                  {paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              )}

              <div className="mt-10 border-t border-rule pt-5 text-sm italic text-snow/60 lg:hidden">
                {listing.brokerage && <p>Listed by {listing.brokerage}</p>}
                <p className="mt-2 text-snow/45">Details come from the listing brokerage and should be verified independently.</p>
              </div>

              {photos.length > 1 && (
                <div className="mt-16">
                  <p className="label text-snow/55">Photographs</p>
                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {photos.slice(1).map((src, i) => (
                      <a key={src} href={src} target="_blank" rel="noopener noreferrer" className="group relative block aspect-[3/2] overflow-hidden bg-panel">
                        <img
                          src={src}
                          alt={`${street}, photograph ${i + 2}`}
                          loading="lazy"
                          className="photo absolute inset-0 h-full w-full"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="hidden border border-rule bg-panel p-8 lg:block">
                <p className="label text-snow/55">Hamptons Coastal app</p>
                <p className="title-2 mt-4">See every photo, save it, and get alerts.</p>
                <p className="mt-3 text-snow/65">The free app has the full listing, maps and market intelligence for the East End.</p>
                <a href={APP_STORE_URL} className="button mt-7 block text-center">
                  Get the free app
                </a>
                <a
                  href={`mailto:info@hamptonscoastal.com?subject=${subject}`}
                  className="mt-4 block border border-rule px-9 py-[1.125rem] text-center text-[0.75rem] uppercase tracking-[0.2em] text-snow transition-colors hover:bg-ink"
                >
                  Ask about this property
                </a>
                {listing.brokerage && <p className="mt-7 border-t border-rule pt-5 text-sm italic text-snow/60">Listed by {listing.brokerage}</p>}
              </div>
              <p className="mt-5 hidden text-sm italic text-snow/45 lg:block">Details come from the listing brokerage and should be verified independently.</p>
            </aside>
          </div>
        </div>
      </article>
    </>
  )
}
