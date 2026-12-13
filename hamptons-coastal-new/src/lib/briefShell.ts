import { formatPrice } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import { LOGO_URL, SITE_ORG_ID } from '@/lib/schema'
import { APP_ID, BRAND_IMAGE, HTML_HEADERS, SITE, esc, escText, injectHead } from '@/lib/webShell'

// Daily Brief listing pages (/listings/<id> and /listing/<id> where <id> is a Brief row's listing id or row id) and
// Morning Brief editions (/morning-brief, /morning-brief/<date>). Same approach as the listing and article routes: the web
// app's own index.html with this page's title, description, canonical, share image and JSON-LD written into the head.

// House style: no em dashes.
const cleanCopy = (t: string) => t.replace(/\s*[\u2014\u2013]\s*/g, ', ')

const num = (v: unknown): number => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

// Only photos re-hosted on our own storage are ever used for a share image: never a hotlink, never stock.
const OWN_PHOTO = /^https:\/\/tfzkenrmzoxrkdntkada\.supabase\.co\/storage\/v1\/object\/public\//i
const BLOCKED_PHOTO = /(eastendli|rackcdn\.com|unsplash\.com|zillow|zillowstatic)/i

function photoList(v: unknown): string[] {
  let arr: unknown = v
  if (typeof v === 'string') {
    try {
      arr = JSON.parse(v)
    } catch {
      arr = v.match(/https?:\/\/[^"'\s,\]]+/g) ?? []
    }
  }
  return Array.isArray(arr) ? arr.filter((u): u is string => typeof u === 'string') : []
}

type BriefRow = {
  id: string
  listing_id: string | null
  address: string | null
  town: string | null
  village: string | null
  event_type: string | null
  listing_type: string | null
  price: number | string | null
  new_price: number | string | null
  beds: number | string | null
  baths: number | string | null
  sqft: number | string | null
  acres: number | string | null
  photo_url: string | null
  photo_urls: unknown
  event_at: string | null
  details?: { description?: string | null; year_built?: number | null } | null
}

export async function fetchBriefRow(id: string): Promise<BriefRow | null> {
  if (!/^[A-Za-z0-9_-]{1,160}$/.test(id)) return null
  try {
    const { data, error } = await supabase.rpc('brief_listing_page', { p_id: id })
    if (error || !data || typeof data !== 'object' || !(data as BriefRow).address) return null
    return data as BriefRow
  } catch {
    return null
  }
}

/** A Daily Brief home's own page. 200 with its own head; noindex (only confirmed listings are indexed), so it is for link previews and visitors. */
export function briefListingResponse(html: string, id: string, r: BriefRow, strict: boolean): Response {
  const [street] = String(r.address).split(',')
  const village = (r.village ?? '').trim() || (r.town ?? '').trim()
  const rental = r.listing_type === 'rental'
  const price = num(r.price) || num(r.new_price)
  const status = r.event_type === 'sold' ? 'Sold' : r.event_type === 'in_contract' ? 'In contract' : ''
  const priceText = rental ? 'For rent' : price ? (status === 'Sold' ? `Sold ${formatPrice(price)}` : formatPrice(price)) : status || 'Hamptons'
  const title = `${street.trim()}${village ? `, ${village}` : ''} | ${priceText} | Hamptons Coastal`

  const facts: string[] = []
  if (num(r.beds)) facts.push(`${num(r.beds)} ${num(r.beds) === 1 ? 'bedroom' : 'bedrooms'}`)
  if (num(r.baths)) facts.push(`${num(r.baths)} ${num(r.baths) === 1 ? 'bath' : 'baths'}`)
  if (num(r.sqft)) facts.push(`${num(r.sqft).toLocaleString('en-US')} sq ft`)
  if (num(r.acres)) facts.push(`${num(r.acres)} ${num(r.acres) === 1 ? 'acre' : 'acres'}`)
  const lead = status && !rental ? `${status}. ` : rental ? 'For rent. ' : ''
  const description = `${lead}${facts.slice(0, 3).join(', ')}${facts.length ? ' in ' : ''}${village || 'the Hamptons'}.`

  const photos = Array.from(new Set([r.photo_url, ...photoList(r.photo_urls)].filter((u): u is string => !!u && OWN_PHOTO.test(u) && !BLOCKED_PHOTO.test(u))))
  const paragraphs = cleanCopy(String(r.details?.description ?? '')).split(/\n+/).map((p) => p.trim()).filter(Boolean)
  const canonical = `${SITE}/listings/${id}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: `${street.trim()}${village ? `, ${village}` : ''}`,
    url: canonical,
    ...(photos[0] ? { image: photos.slice(0, 6) } : {}),
    ...(paragraphs[0] ? { description: paragraphs[0] } : {}),
    ...(price && !rental ? { offers: { '@type': 'Offer', price, priceCurrency: 'USD' } } : {}),
    about: {
      '@type': 'SingleFamilyResidence',
      address: { '@type': 'PostalAddress', streetAddress: street.trim(), addressLocality: village, addressRegion: 'NY' },
      ...(num(r.beds) ? { numberOfBedrooms: num(r.beds) } : {}),
      ...(num(r.baths) ? { numberOfBathroomsTotal: num(r.baths) } : {}),
      ...(num(r.sqft) ? { floorSize: { '@type': 'QuantitativeValue', value: num(r.sqft), unitCode: 'FTK' } } : {}),
    },
  }

  const noscript =
    `<main><p>${escText(village)}${rental ? ', for rent' : ''}</p><h1>${escText(street.trim())}</h1>` +
    (price && !rental ? `<p>${escText(priceText)}</p>` : '') +
    (facts.length ? `<p>${escText(facts.join(', '))}</p>` : '') +
    paragraphs.map((p) => `<p>${escText(p)}</p>`).join('') +
    photos.slice(0, 12).map((src, i) => `<img src="${esc(src)}" alt="${esc(`${street.trim()}, photograph ${i + 1}`)}" width="640" />`).join('') +
    `<p><a href="https://apps.apple.com/us/app/hamptons-coastal/id${APP_ID}">Get the free Hamptons Coastal app</a></p></main>`

  const body = injectHead(html, canonical, {
    title,
    description,
    image: photos[0] || BRAND_IMAGE,
    imageAlt: photos[0] ? `${street.trim()}${village ? `, ${village}` : ''}` : undefined,
    robots: 'noindex, follow',
    jsonLd,
    noscript,
  })
  void strict
  return new Response(body, { status: 200, headers: HTML_HEADERS })
}

// ---- Morning Brief ----

type EditionRow = { edition_date: string; title: string | null; dek: string | null; hero_url: string | null; publish_at: string | null; body_text: string | null }

const MB_DEFAULT_DESCRIPTION = 'The Morning Brief: this morning on the East End in two minutes. Weather, surf, tides, the lead story, quick hits and what is on today and tonight.'

export async function fetchEditionRow(date: string): Promise<EditionRow | null> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  try {
    const { data, error } = await supabase
      .from('morning_briefs')
      .select('edition_date,title,dek,hero_url,publish_at,body_text')
      .eq('edition_date', date)
      .lte('publish_at', new Date().toISOString())
      .limit(1)
    if (error || !data || !data[0]) return null
    return data[0] as EditionRow
  } catch {
    return null
  }
}

export function morningBriefIndexResponse(html: string): Response {
  const body = injectHead(html, `${SITE}/morning-brief`, {
    title: 'The Morning Brief | Hamptons Coastal',
    description: MB_DEFAULT_DESCRIPTION,
    image: BRAND_IMAGE,
    robots: 'index, follow',
  })
  return new Response(body, { status: 200, headers: HTML_HEADERS })
}

export function morningBriefEditionResponse(html: string, date: string, e: EditionRow | null): Response {
  const canonical = `${SITE}/morning-brief/${date}`
  if (!e) {
    const body = injectHead(html, canonical, {
      title: 'The Morning Brief | Hamptons Coastal',
      description: MB_DEFAULT_DESCRIPTION,
      image: BRAND_IMAGE,
      robots: 'noindex, follow',
    })
    return new Response(body, { status: 404, headers: HTML_HEADERS })
  }
  const name = cleanCopy(e.title || `The Morning Brief, ${date}`)
  const description = cleanCopy(e.dek || MB_DEFAULT_DESCRIPTION)
  const hero = e.hero_url && OWN_PHOTO.test(e.hero_url) ? e.hero_url : null
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: name,
    description,
    image: [hero || BRAND_IMAGE],
    datePublished: e.publish_at ?? undefined,
    dateModified: e.publish_at ?? undefined,
    author: { '@type': 'Organization', name: 'Hamptons Coastal Editorial' },
    publisher: { '@type': 'Organization', '@id': SITE_ORG_ID, name: 'Hamptons Coastal', url: SITE, logo: { '@type': 'ImageObject', url: LOGO_URL } },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    url: canonical,
    inLanguage: 'en-US',
    isAccessibleForFree: true,
    articleSection: 'Morning Brief',
  }
  const paragraphs = cleanCopy(e.body_text || '').split(/\n+/).map((p) => p.trim()).filter(Boolean).slice(0, 60)
  const noscript = `<main><h1>${escText(name)}</h1>${paragraphs.map((p) => `<p>${escText(p)}</p>`).join('')}</main>`
  const body = injectHead(html, canonical, {
    title: `${name} | Hamptons Coastal`,
    description,
    image: hero || BRAND_IMAGE,
    imageAlt: hero ? name : undefined,
    ogType: 'article',
    robots: 'index, follow',
    jsonLd,
    noscript,
  })
  return new Response(body, { status: 200, headers: HTML_HEADERS })
}
