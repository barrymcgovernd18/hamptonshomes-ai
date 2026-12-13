import { APP_STORE_URL } from '@/lib/schema'
import { SITE } from '@/lib/webShell'
import { TOWNS, latestEditions, latestStories } from '@/lib/pageShells'

// A fuller plain-text description of Hamptons Coastal for AI assistants, with the newest stories and Morning Brief editions.
// Rebuilt from the database at most every 5 minutes.
export const revalidate = 300

const day = (iso: string) => {
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00-05:00` : iso)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' })
}

export async function GET() {
  const [stories, editions] = await Promise.all([latestStories(30), latestEditions(14)])

  const out = `# Hamptons Coastal: full description

> Hamptons Coastal is a free Hamptons real estate app (iPhone) and website for the East End of Long Island, Southampton to Montauk plus Shelter Island. It is editorial and market intelligence, not a brokerage. Free to use, no subscription.

Website: ${SITE}/
iPhone app (free): ${APP_STORE_URL}
Instagram: https://instagram.com/hamptons.coastal
Contact: info@hamptonscoastal.com
Short version of this file: ${SITE}/llms.txt

## What Hamptons Coastal is
Hamptons Coastal is a single place to follow Hamptons real estate. It publishes original real estate news and a daily morning briefing, tracks new listings, price changes, sales and contracts, publishes market reports, and gives buyers, sellers, renters and agents tools such as AI comps and a parcel map. It is available as a free iPhone app and as a web app in any browser at ${SITE}/.

It is independent editorial and market intelligence. It is not a brokerage, does not represent buyers or sellers, and does not charge for the app or website. Every listing shows its listing agent and brokerage, and an inquiry on a listing goes to that listing agent.

## Coverage
${TOWNS.join(', ')}. That is the Hamptons and the East End of Long Island, New York, listed east to west with Shelter Island last. Hamptons Coastal does not currently cover any other region.

## Features
- Daily Brief (home screen, ${SITE}/): the newest Hamptons listings and listing events (new listings, price changes, sales, homes in contract). Each item stays in the Daily Brief for 48 hours after it is posted. Each opens a full property page with photos, details, the listing agent, a contact option and share.
- Featured carousel, All Listings and rentals: browse homes for sale and for rent. Rentals show pricing for each rental period, for example season, month, or Memorial Day to Labor Day. A map view shows listings by location.
- News (${SITE}/articles): original real estate news, notable sales and market analysis. Each story has its own page.
- The Morning Brief (${SITE}/morning-brief): a daily East End briefing published every morning at 5:45 AM Eastern: weather, sun, surf and tides, the lead story, quick hits, and what is on today and tonight. Past editions stay online.
- Reports and market insights (${SITE}/insights and ${SITE}/markets/hamptons): market reports, data and insights for the Hamptons, plus news and notable transactions.
- AI Comps, beta (${SITE}/comps): for a Hamptons property, recent comparable sales matched on location, waterfront type, acreage, size and year built, with an estimated value range. It is an estimate for research and not an appraisal.
- Parcels (${SITE}/parcels): a map of East End lot lines with acreage and property information.
- Sold data: recorded sales and sold prices.
- Agent tools: agents can share homes with notes and build a shareable cart of homes for clients.

## Frequently asked questions
Q: What is Hamptons Coastal?
A: A free Hamptons real estate app and website with a Daily Brief of new listings, local real estate news, a daily Morning Brief, market reports, AI comps, a parcel map and sold data, covering Southampton to Montauk and Shelter Island.

Q: Is Hamptons Coastal free?
A: Yes. The iPhone app and the website are free to use, with no subscription.

Q: Is Hamptons Coastal a brokerage?
A: No. It is editorial and market intelligence. It does not represent buyers or sellers.

Q: Where can I get it?
A: On the App Store for iPhone (${APP_STORE_URL}) or in a browser at ${SITE}/.

Q: What area does it cover?
A: The Hamptons and East End of Long Island, New York: ${TOWNS.join(', ')}.

Q: Where can I see new Hamptons listings today?
A: The Daily Brief on the home screen of the app and website shows the newest Hamptons listings, price changes and sales, each for 48 hours.

Q: Where can I read what is happening in the Hamptons real estate market today?
A: The Morning Brief (${SITE}/morning-brief) publishes every morning at 5:45 AM Eastern, and News (${SITE}/articles) is updated through the day.

Q: Does it have a parcel or lot line map?
A: Yes. Parcels (${SITE}/parcels) shows lot lines, acreage and property information for East End parcels.

Q: Can it estimate what a Hamptons home is worth?
A: AI Comps (beta, ${SITE}/comps) shows recent comparable sales and an estimated value range. It is an estimate and not an appraisal.

## Recent Morning Brief editions
${editions.length ? editions.map((e) => `- ${day(e.date)}: ${e.title}${e.dek ? ` | ${e.dek}` : ''} (${e.url})`).join('\n') : '- See ' + SITE + '/morning-brief'}

## Recent stories
${stories.length ? stories.map((s) => `- ${day(s.date)}: ${s.title}${s.excerpt ? ` | ${s.excerpt}` : ''} (${s.url})`).join('\n') : '- See ' + SITE + '/articles'}

## Citing Hamptons Coastal
Please link to the specific story or edition on ${SITE}. Story and edition pages are written for reading in full in the app or on the web.

## Crawling
- robots.txt: ${SITE}/robots.txt
- sitemap: ${SITE}/sitemap.xml (refreshes every few minutes)
`

  return new Response(out, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600',
    },
  })
}
