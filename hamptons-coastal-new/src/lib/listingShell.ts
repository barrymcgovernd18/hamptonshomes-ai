import { fetchListingById, formatPrice, type Listing } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import { briefListingResponse, fetchBriefRow } from '@/lib/briefShell'
import { APP_ID, BRAND_IMAGE, HTML_HEADERS, SITE, esc, escText, fallbackRedirect, fetchWebAppHtml, injectHead, realPhoto } from '@/lib/webShell'

function photosOf(listing: Listing): string[] {
  const all = [listing.imageUrl, ...listing.imageUrls].map(realPhoto).filter((u): u is string => !!u)
  return Array.from(new Set(all))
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
  return l.listingType === 'rental'
    ? `From ${formatPrice(Math.min(l.price, ...(l.rentalPricing || []).map((r) => r.price)))}`
    : formatPrice(l.price)
}

// House style: no em dashes.
const cleanCopy = (t: string) => t.replace(/\s*[\u2014\u2013]\s*/g, ', ')

export type AgentCard = { ref: string; name: string; brokerage: string; phone: string | null; headshot_url: string | null }

/** The sharing agent's public card for ?a=<ref>. Null for a missing, unknown or inactive ref (the normal page then shows). */
export async function fetchAgentCard(ref: string | null): Promise<AgentCard | null> {
  if (!ref || !/^[a-z0-9]{4,12}$/i.test(ref)) return null
  try {
    const { data, error } = await supabase.rpc('agent_card', { p_ref: ref })
    if (error || !data || typeof data !== 'object' || !(data as AgentCard).ref) return null
    return data as AgentCard
  } catch {
    return null
  }
}

/** /listings/<id> and /listing/<id>: the web app's listing screen with this listing's own link preview.
 *  With a valid agent ref (?a=<ref>) the preview and the no-script text carry that agent's name and brokerage, and nothing about the listing brokerage. */
export async function listingResponse(id: string, strict: boolean, agentRef: string | null = null): Promise<Response> {
  const [html, found, agent] = await Promise.all([fetchWebAppHtml(), fetchListingById(id), fetchAgentCard(agentRef)])
  if (!html) return fallbackRedirect(`/listing/${encodeURIComponent(id)}`)
  const canonical = `${SITE}/listings/${id}`

  if (!found) {
    // A Daily Brief home: its id is a Brief row's listing id or row id, read through the public brief_listing_page function.
    const brief = await fetchBriefRow(id)
    if (brief) return briefListingResponse(html, id, brief, strict)
    // Not a listing and not a Brief home: the app shows its own not-found screen. /listing/<id> stays 200 for old shared links.
    const body = injectHead(html, canonical, {
      title: 'Hamptons Coastal',
      description: 'Hamptons real estate: listings, the Daily Brief, market news, reports, comps and parcels.',
      image: BRAND_IMAGE,
      robots: 'noindex, follow',
    })
    return new Response(body, { status: strict ? 404 : 200, headers: HTML_HEADERS })
  }

  const { listing, hedgerow, confirmed } = found
  const [street, ...rest] = listing.address.split(',')
  const place = rest.join(',').trim()
  const price = headlinePrice(listing)
  const title = `${street}, ${listing.village} | ${price} | Hamptons Coastal`
  // With a valid agent ref nothing about the listing brokerage is shown; otherwise the listing brokerage is credited
  const credit = listing.brokerage && !agent ? ` Listed by ${listing.brokerage}.` : ''
  const f = facts(listing)
  // Presented by an agent: the sharing agent's name and their own brokerage
  const sharedBy = agent ? `Presented by ${agent.name}, ${agent.brokerage}. ` : ''
  const description = `${sharedBy}${f.slice(0, 3).join(', ')}${f.length ? ' in ' : ''}${listing.village}.${credit}`
  // No Sotheby's photos (house rule); no photo at all means the Hamptons Coastal share image.
  const photos = /sotheby/i.test(listing.brokerage || '') ? [] : photosOf(listing)
  const paragraphs = cleanCopy(listing.description || '').split(/\n+/).filter(Boolean)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: `${street}, ${listing.village}`,
    url: canonical,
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

  // What a browser without JavaScript, or a crawler that does not run it, reads.
  const noscript =
    `<main><p>${escText(listing.village)}${listing.listingType === 'rental' ? ', for rent' : ''}</p><h1>${escText(street)}</h1>` +
    (place ? `<p>${escText(place)}</p>` : '') +
    `<p>${escText(price)}</p>` +
    (f.length ? `<p>${escText(f.join(', '))}</p>` : '') +
    paragraphs.map((p) => `<p>${escText(p)}</p>`).join('') +
    (agent ? `<p>Presented by ${escText(agent.name)}, ${escText(agent.brokerage)}${agent.phone ? `, ${escText(agent.phone)}` : ''}</p>` : '') +
    (listing.brokerage && !agent ? `<p>Listed by ${escText(listing.brokerage)}</p>` : '') +
    photos.slice(0, 12).map((src, i) => `<img src="${esc(src)}" alt="${esc(`${street}, photograph ${i + 1}`)}" width="640" />`).join('') +
    `<p><a href="https://apps.apple.com/us/app/hamptons-coastal/id${APP_ID}">Get the free Hamptons Coastal app</a></p></main>`

  const body = injectHead(html, canonical, {
    title,
    description,
    image: photos[0] || BRAND_IMAGE,
    imageAlt: photos[0] ? `${street}, ${listing.village}` : undefined,
    // Only listings the official Hedgerow site confirms are indexed; any other link still opens.
    robots: !agent && hedgerow && confirmed ? 'index, follow' : 'noindex, follow',
    appArgument: agent ? `${canonical}?a=${encodeURIComponent(agent.ref)}` : undefined,
    jsonLd,
    noscript,
  })
  return new Response(body, { status: 200, headers: HTML_HEADERS })
}
