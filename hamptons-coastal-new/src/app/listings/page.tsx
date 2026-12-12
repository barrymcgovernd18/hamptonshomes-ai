import type { Metadata } from 'next'
import Link from 'next/link'
import { fetchListings, LISTING_BROKERAGE_NAME } from '@/lib/api'
import { ListingCard } from '@/components/ListingCard'
import PageHeader from '@/components/PageHeader'

export const revalidate = 300

export const metadata: Metadata = {
  alternates: { canonical: '/listings' },
  title: 'Listings',
  description: `Properties listed by ${LISTING_BROKERAGE_NAME}.`,
}

export default async function ListingsPage() {
  const listings = await fetchListings()

  return (
    <>
      <PageHeader title="Listings" intro={`Properties listed by ${LISTING_BROKERAGE_NAME}.`} />

      <div className="mx-auto max-w-page px-6 py-16 lg:px-12 lg:py-24">
        {listings.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-x-12 gap-y-20 md:grid-cols-2">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} showDescription />
              ))}
            </div>
            <p className="mt-20 border-t border-rule pt-6 text-sm italic text-snow/55">
              Details come from the brokerage and should be verified independently.
            </p>
          </>
        ) : (
          <p className="text-xl text-snow/70">
            There are no listings to show right now. For market news, read the{' '}
            <Link href="/articles" className="link text-snow">
              latest articles
            </Link>
            .
          </p>
        )}
      </div>
    </>
  )
}
