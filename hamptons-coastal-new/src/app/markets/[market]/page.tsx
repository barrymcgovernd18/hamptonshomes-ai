import { getArticles, MARKETS, isHiddenMarket } from '@/lib/supabase'
import { HeroStory, ArticleCard } from '@/components/ArticleCard'
import PageHeader from '@/components/PageHeader'
import SectionHeading from '@/components/SectionHeading'
import FigureLedger from '@/components/FigureLedger'
import Ticker from '@/components/Ticker'
import { articleHref } from '@/components/ArticleCard'
import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

export const revalidate = 300

export async function generateStaticParams() {
  return MARKETS.map((market) => ({ market: market.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: { market: string }
}): Promise<Metadata> {
  const market = MARKETS.find((m) => m.slug === params.market)
  if (!market) return { title: 'Market Not Found', robots: { index: false, follow: true } }

  return {
    title: `${market.name} Real Estate News`,
    alternates: { canonical: `/markets/${params.market}` },
    description: `Luxury real estate news, market analysis, and notable transactions in ${market.name}.`,
  }
}

export default async function MarketPage({
  params,
}: {
  params: { market: string }
}) {
  if (isHiddenMarket(params.market)) redirect('/markets/hamptons')
  const market = MARKETS.find((m) => m.slug === params.market)
  if (!market) notFound()

  const articles = await getArticles({ market: market.slug, limit: 31 })
  const lead = articles[0]
  const rest = articles.slice(1)

  if (!lead) {
    return (
      <div className="pt-[4.75rem]">
        <PageHeader title={market.name} intro={`No articles yet for ${market.name}.`} />
      </div>
    )
  }

  return (
    <>
      <HeroStory article={lead} kicker={market.name} />

      <Ticker items={rest.slice(0, 10).map((a) => ({ href: articleHref(a), title: a.title, location: a.category_name }))} />

      <FigureLedger articles={rest} limit={4} />

      {rest.length > 0 && (
        <div className="mx-auto max-w-page px-6 py-20 lg:px-12 lg:py-28">
          <SectionHeading title={`More from ${market.name}`} />
          <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </div>
      )}
    </>
  )
}
