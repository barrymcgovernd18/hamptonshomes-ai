import { getArticles, slugify, supabase } from '@/lib/supabase'
import { APP_STORE_URL } from '@/lib/schema'
import { BRAND_IMAGE, HTML_HEADERS, SITE, escText, esc, fallbackRedirect, fetchWebAppHtml, injectHead } from '@/lib/webShell'

// Pages the web app draws itself (home, Reports, AI Comps, Parcels, Morning Brief archive). Same approach as the article
// and listing routes: the web app's own index.html with a descriptive title, description, canonical, JSON-LD and a
// no-script summary written into it. Visitors see the web app exactly as before; the extra text is only read by crawlers and
// browsers without JavaScript.

// House style: no em dashes.
const cleanCopy = (t: string) => t.replace(/\s*[\u2014\u2013]\s*/g, ', ')

export const TOWNS = ['Southampton', 'Water Mill', 'Sag Harbor', 'Bridgehampton', 'Sagaponack', 'Wainscott', 'East Hampton', 'Amagansett', 'Montauk', 'Shelter Island']

const withTimeout = <T,>(p: Promise<T>, ms: number, fallback: T): Promise<T> =>
  Promise.race([p.catch(() => fallback), new Promise<T>((r) => setTimeout(() => r(fallback), ms))])

export type Story = { title: string; excerpt: string; url: string; date: string }
export type Edition = { date: string; title: string; dek: string; url: string }

export async function latestStories(n: number): Promise<Story[]> {
  // Approved stories from the markets that are shown (Hamptons only), newest first.
  const all = await withTimeout(getArticles({ limit: n }), 2500, [] as Awaited<ReturnType<typeof getArticles>>)
  return all.map((a) => ({ title: cleanCopy(a.title), excerpt: cleanCopy(a.excerpt || ''), url: `${SITE}/articles/${slugify(a.title)}?id=${a.id}`, date: a.published_at }))
}

export async function latestEditions(n: number): Promise<Edition[]> {
  const q = (async () => {
    const { data } = await supabase
      .from('morning_briefs')
      .select('edition_date,title,dek,publish_at')
      .lte('publish_at', new Date().toISOString())
      .order('edition_date', { ascending: false })
      .limit(n)
    return ((data as { edition_date: string; title: string | null; dek: string | null }[]) ?? []).map((e) => ({
      date: e.edition_date,
      title: cleanCopy(e.title || `The Morning Brief, ${e.edition_date}`),
      dek: cleanCopy(e.dek || ''),
      url: `${SITE}/morning-brief/${e.edition_date}`,
    }))
  })()
  return withTimeout(q, 2500, [] as Edition[])
}

const dateLabel = (iso: string) => {
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00-05:00` : iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' })
}

const li = (href: string, label: string, text: string) => `<li><a href="${esc(href)}">${escText(label)}</a>: ${escText(text)}</li>`

const sectionLinks = () =>
  '<ul>' +
  li(`${SITE}/`, 'Daily Brief and Home', 'new Hamptons listings, price changes, sales and contracts (each stays 48 hours), a Featured carousel, all listings, rentals and a map') +
  li(`${SITE}/articles`, 'News', 'original Hamptons real estate news, notable sales and analysis') +
  li(`${SITE}/morning-brief`, 'The Morning Brief', 'a daily East End briefing published at 5:45 AM Eastern') +
  li(`${SITE}/insights`, 'Reports', 'Hamptons market reports, data and insights') +
  li(`${SITE}/markets/hamptons`, 'Hamptons market hub', 'news, market analysis and notable transactions') +
  li(`${SITE}/comps`, 'AI Comps (beta)', 'comparable recent sales and an estimated value range') +
  li(`${SITE}/parcels`, 'Parcels', 'lot lines, acreage and property information') +
  li(`${SITE}/listings`, 'Listings', 'homes with price, beds, baths, square footage and listing agent') +
  '</ul>'

const footer = () =>
  `<p>Hamptons Coastal covers ${TOWNS.join(', ')}. It is free to use with no subscription, and it is editorial and market intelligence, not a brokerage. Get the <a href="${APP_STORE_URL}">free Hamptons Coastal iPhone app</a>. Contact: info@hamptonscoastal.com. <a href="${SITE}/llms.txt">llms.txt</a>.</p>`

const storyList = (stories: Story[]) =>
  '<ul>' + stories.map((s) => `<li><a href="${esc(s.url)}">${escText(s.title)}</a> (${escText(dateLabel(s.date))}): ${escText(s.excerpt)}</li>`).join('') + '</ul>'

const editionList = (eds: Edition[]) =>
  '<ul>' + eds.map((e) => `<li><a href="${esc(e.url)}">${escText(e.title)}</a> (${escText(dateLabel(e.date))}): ${escText(e.dek)}</li>`).join('') + '</ul>'

type Page = 'home' | 'insights' | 'comps' | 'parcels' | 'morning-brief'

export async function pageShellResponse(page: Page): Promise<Response> {
  const path = page === 'home' ? '/' : `/${page}`
  const [html, stories, editions] = await Promise.all([
    fetchWebAppHtml(),
    page === 'morning-brief' ? Promise.resolve([] as Story[]) : latestStories(page === 'home' ? 8 : 5),
    page === 'home' || page === 'morning-brief' ? latestEditions(page === 'home' ? 3 : 14) : Promise.resolve([] as Edition[]),
  ])
  if (!html) return fallbackRedirect(path)
  const canonical = page === 'home' ? `${SITE}/` : `${SITE}${path}`

  let title: string
  let description: string
  let ogTitle: string | undefined
  let noscript: string
  let jsonLd: object | undefined

  if (page === 'home') {
    title = 'Hamptons Coastal | Hamptons Real Estate Listings, News & Market Reports'
    ogTitle = 'Hamptons Coastal'
    description = 'The free Hamptons real estate app and website: a Daily Brief of new listings, all listings and rentals on a map, local news, the Morning Brief, market reports, AI comps and parcel lot lines for Southampton to Montauk.'
    noscript =
      '<main><h1>Hamptons Coastal: the free Hamptons real estate app and website</h1>' +
      '<p>Hamptons Coastal is a free app and website for Hamptons real estate on the East End of Long Island, from Southampton to Montauk and Shelter Island. It brings together a Daily Brief of new listings, all listings and rentals, a map, original real estate news, a daily Morning Brief, market reports, AI comps, parcel lot lines and sold data in one place.</p>' +
      '<h2>What is new on the Hamptons real estate market today</h2>' +
      (editions[0] ? `<p>Latest Morning Brief: <a href="${esc(editions[0].url)}">${escText(editions[0].title)}</a>. ${escText(editions[0].dek)}</p>` : '') +
      (stories.length ? '<h3>Latest Hamptons real estate news</h3>' + storyList(stories) : '') +
      '<h2>What is in Hamptons Coastal</h2>' + sectionLinks() +
      '<h2>Which towns are covered?</h2><p>' + TOWNS.join(', ') + '.</p>' +
      '<h2>Is it free?</h2><p>Yes. The app and website are free to use, with no subscription.</p>' +
      '<h2>Is Hamptons Coastal a brokerage?</h2><p>No. It is editorial and market intelligence. Each listing shows its listing agent and brokerage, and inquiries on a listing go to that agent.</p>' +
      footer() + '</main>'
    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${SITE}/#webpage`,
      url: canonical,
      name: title,
      description,
      inLanguage: 'en-US',
      isPartOf: { '@id': `${SITE}/#website` },
      about: { '@id': `${SITE}/#organization` },
      primaryImageOfPage: { '@type': 'ImageObject', url: BRAND_IMAGE },
    }
  } else if (page === 'insights') {
    title = 'Hamptons Real Estate Market Reports & Insights | Hamptons Coastal'
    description = 'Hamptons real estate market reports, sales data and insights for Southampton to Montauk, from Hamptons Coastal. Free in the app and on the web.'
    noscript =
      '<main><h1>Hamptons real estate market reports and insights</h1>' +
      '<p>Reports on the Hamptons real estate market: sales volume, prices and trends across Southampton, Water Mill, Sag Harbor, Bridgehampton, Sagaponack, Wainscott, East Hampton, Amagansett, Montauk and Shelter Island, plus notable transactions. Free to read.</p>' +
      '<p>See also the <a href="' + SITE + '/markets/hamptons">Hamptons market hub</a>.</p>' +
      (stories.length ? '<h2>Latest market news</h2>' + storyList(stories) : '') +
      '<h2>More from Hamptons Coastal</h2>' + sectionLinks() + footer() + '</main>'
  } else if (page === 'comps') {
    title = 'AI Comps for Hamptons Homes | Hamptons Coastal'
    description = 'AI comps (beta) for Hamptons homes: recent comparable sales matched on location, waterfront, acreage, size and year built, with an estimated value range. Free in the Hamptons Coastal app.'
    noscript =
      '<main><h1>AI Comps for Hamptons homes (beta)</h1>' +
      '<p>AI Comps finds recent comparable sales for a Hamptons property and shows an estimated value range. Comparable sales are matched on location, waterfront type, acreage, size and year built, so oceanfront homes are compared with oceanfront sales and dry lots are not compared with waterfront homes. It is an estimate for research and not an appraisal.</p>' +
      '<h2>More from Hamptons Coastal</h2>' + sectionLinks() + footer() + '</main>'
  } else if (page === 'parcels') {
    title = 'Hamptons Parcel Map: Lot Lines & Property Info | Hamptons Coastal'
    description = 'Hamptons parcel map: lot lines, acreage and property information for East End parcels, Southampton to Montauk. Free in the Hamptons Coastal app and on the web.'
    noscript =
      '<main><h1>Hamptons parcel map: lot lines and property information</h1>' +
      '<p>Look up a Hamptons parcel on the map to see its lot lines, acreage and property information across Southampton, Water Mill, Sag Harbor, Bridgehampton, Sagaponack, Wainscott, East Hampton, Amagansett, Montauk and Shelter Island. Free to use.</p>' +
      '<h2>More from Hamptons Coastal</h2>' + sectionLinks() + footer() + '</main>'
  } else {
    title = 'The Morning Brief: Daily Hamptons Real Estate & East End Briefing | Hamptons Coastal'
    description = 'The Morning Brief from Hamptons Coastal, published every morning at 5:45 AM ET: East End weather, surf and tides, the lead story, quick hits and what is on today and tonight.'
    noscript =
      '<main><h1>The Morning Brief</h1>' +
      '<p>The Morning Brief is the Hamptons Coastal daily East End briefing, published every morning at 5:45 AM Eastern. Each edition covers the weather, surf and tides, the lead story, quick hits on Hamptons real estate and local news, and what is on today and tonight. Free to read.</p>' +
      (editions.length ? '<h2>Recent editions</h2>' + editionList(editions) : '') +
      '<h2>More from Hamptons Coastal</h2>' + sectionLinks() + footer() + '</main>'
  }

  const body = injectHead(html, canonical, {
    title,
    ogTitle,
    description,
    image: BRAND_IMAGE,
    imageAlt: 'Hamptons Coastal',
    robots: 'index, follow',
    jsonLd,
    noscript,
  })
  return new Response(body, { status: 200, headers: HTML_HEADERS })
}
