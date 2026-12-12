import { fetchListings, isConfirmedListing } from '@/lib/api'
import { getArticles, slugify, MARKETS, supabase } from '@/lib/supabase'
import { MetadataRoute } from 'next'

const SITE = 'https://hamptonscoastal.com'

// Built from the database and rebuilt at most every 5 minutes, so a new article, listing or Morning Brief appears without
// anyone touching the site. Only pages that allow indexing are listed: listings the official list confirms, approved
// articles from the markets that are shown, and published Morning Brief editions. Daily Brief homes, rentals, previews
// and shared reports are served to visitors and link previews but are not listed.
export const revalidate = 300

async function allArticles() {
  const out: Awaited<ReturnType<typeof getArticles>> = []
  for (let offset = 0; offset < 5000; offset += 500) {
    const page = await getArticles({ limit: 500, offset }).catch(() => [])
    out.push(...page)
    if (page.length < 500) break
  }
  return out
}

async function editions(): Promise<{ edition_date: string; publish_at: string | null }[]> {
  try {
    const { data } = await supabase
      .from('morning_briefs')
      .select('edition_date,publish_at')
      .lte('publish_at', new Date().toISOString())
      .order('edition_date', { ascending: false })
      .limit(1000)
    return (data as { edition_date: string; publish_at: string | null }[]) ?? []
  } catch {
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, listings, briefs] = await Promise.all([allArticles(), fetchListings(), editions()])
  const now = new Date()

  const articleUrls = articles.map((article) => ({
    url: `${SITE}/articles/${slugify(article.title)}?id=${article.id}`,
    lastModified: new Date(article.published_at),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  const listingUrls = listings
    .filter((l) => l.listingType !== 'rental' && isConfirmedListing(l.address))
    .map((l) => ({
      url: `${SITE}/listings/${l.id}`,
      lastModified: l.createdAt ? new Date(l.createdAt) : now,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))

  const briefUrls = briefs.map((b) => ({
    url: `${SITE}/morning-brief/${b.edition_date}`,
    lastModified: new Date(b.publish_at || b.edition_date),
    changeFrequency: 'yearly' as const,
    priority: 0.6,
  }))

  const marketUrls = MARKETS.map((market) => ({
    url: `${SITE}/markets/${market.slug}`,
    lastModified: now,
    changeFrequency: 'daily' as const,
    priority: 0.9,
  }))

  return [
    { url: SITE, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE}/articles`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE}/listings`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE}/morning-brief`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    // App screens served by the web app
    ...['/insights', '/comps', '/parcels'].map((path) => ({
      url: `${SITE}${path}`,
      lastModified: now,
      changeFrequency: 'daily' as const,
      priority: 0.8,
    })),
    ...marketUrls,
    ...listingUrls,
    ...articleUrls,
    ...briefUrls,
    { url: `${SITE}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE}/markets/sag-harbor-waterfront-2026`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE}/download`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE}/support`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ]
}
