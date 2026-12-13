import { getArticles, MARKETS, CATEGORIES } from '@/lib/supabase'
import { ArticleCard, ArticleFeature } from '@/components/ArticleCard'
import PageHeader from '@/components/PageHeader'
import Link from 'next/link'
import type { Metadata } from 'next'

export const revalidate = 300

export const metadata: Metadata = {
  alternates: { canonical: '/articles' },
  title: 'Hamptons Real Estate News',
  description: 'Original Hamptons real estate news, notable sales and market analysis for Southampton to Montauk, published through the day. Free from Hamptons Coastal.',
}

function href(market?: string, category?: string) {
  const query = new URLSearchParams()
  if (market) query.set('market', market)
  if (category) query.set('category', category)
  const qs = query.toString()
  return qs ? `/articles?${qs}` : '/articles'
}

function Filter({ label, to, active }: { label: string; to: string; active: boolean }) {
  return (
    <Link
      href={to}
      aria-current={active ? 'true' : undefined}
      className={`label border px-5 py-3.5 transition-colors ${
        active ? 'border-snow bg-snow text-night' : 'border-snow/25 text-snow/75 hover:border-snow hover:text-snow'
      }`}
    >
      {label}
    </Link>
  )
}

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: { market?: string; category?: string }
}) {
  const market = MARKETS.find((m) => m.slug === searchParams.market)?.slug
  const category = CATEGORIES.find((c) => c.slug === searchParams.category)?.slug

  const articles = await getArticles({ market, category, limit: 60 })
  const [first, ...others] = articles

  return (
    <>
      <PageHeader title="Articles" intro="Luxury real estate news and market intelligence.">
        <div className="mt-12 space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="label w-24 text-tide">Market</span>
            <Filter label="All" to={href(undefined, category)} active={!market} />
            {MARKETS.map((m) => (
              <Filter key={m.id} label={m.name} to={href(m.slug, category)} active={market === m.slug} />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="label w-24 text-tide">Category</span>
            <Filter label="All" to={href(market, undefined)} active={!category} />
            {CATEGORIES.map((c) => (
              <Filter key={c.id} label={c.name} to={href(market, c.slug)} active={category === c.slug} />
            ))}
          </div>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-page px-6 py-16 lg:px-12 lg:py-24">
        {first ? (
          <>
            <div className="max-w-4xl">
              <ArticleFeature article={first} />
            </div>
            {others.length > 0 && (
              <div className="mt-20 grid grid-cols-1 gap-x-12 gap-y-16 border-t border-rule pt-16 md:grid-cols-2 lg:grid-cols-3">
                {others.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="text-xl text-snow/70">
            No articles match these filters.{' '}
            <Link href="/articles" className="link text-snow">
              Show all articles
            </Link>
          </p>
        )}
      </div>
    </>
  )
}
