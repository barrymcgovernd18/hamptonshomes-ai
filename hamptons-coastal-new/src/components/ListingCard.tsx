/* eslint-disable @next/next/no-img-element */
import { formatPrice, type Listing } from '@/lib/api'

function facts(listing: Listing): string[] {
  const out: string[] = []
  if (listing.beds) out.push(`${listing.beds} ${listing.beds === 1 ? 'bedroom' : 'bedrooms'}`)
  if (listing.baths) out.push(`${listing.baths} ${listing.baths === 1 ? 'bath' : 'baths'}`)
  if (listing.sqft) out.push(`${listing.sqft.toLocaleString('en-US')} sq ft`)
  if (listing.acres) out.push(`${listing.acres} ${listing.acres === 1 ? 'acre' : 'acres'}`)
  return out
}

export function ListingCard({
  listing,
  showDescription = false,
  onInk = false,
}: {
  listing: Listing
  showDescription?: boolean
  onInk?: boolean
}) {
  const subject = encodeURIComponent(`Listing inquiry: ${listing.address}, ${listing.village}`)
  const strong = onInk ? 'text-snow' : 'text-snow'
  const soft = onInk ? 'text-snow/65' : 'text-snow/65'
  const line = onInk ? 'border-rule' : 'border-rule'

  return (
    <article className="group">
      <div className="relative aspect-[3/2] overflow-hidden bg-panel">
        {listing.imageUrl && (
          // Plain img: listing photos can live on hosts outside next.config.js
          <img
            src={listing.imageUrl}
            alt={`${listing.address}, ${listing.village}`}
            loading="lazy"
            className="photo absolute inset-0 h-full w-full"
          />
        )}
      </div>
      <p className={`label mt-6 ${onInk ? 'text-tide' : 'text-snow/55'}`}>
        {listing.village}
        {listing.listingType === 'rental' ? ', for rent' : ''}
        {listing.inContract && <span className="ml-4 border border-current px-2 py-1">In contract</span>}
      </p>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className={`title-2 ${strong}`}>{listing.address}</h3>
        <p className={`title-2 ${strong}`}>{formatPrice(listing.price)}</p>
      </div>
      {facts(listing).length > 0 && <p className={`mt-2 ${soft}`}>{facts(listing).join(', ')}</p>}
      {showDescription && listing.description && (
        <p className={`mt-4 line-clamp-4 leading-relaxed ${soft}`}>{listing.description}</p>
      )}
      <p className={`mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t pt-4 text-sm ${line} ${soft}`}>
        <span>Listed by {listing.brokerage}</span>
        <a href={`mailto:info@hamptonscoastal.com?subject=${subject}`} className={`cta ${strong}`}>
          Ask about this property
        </a>
      </p>
    </article>
  )
}
