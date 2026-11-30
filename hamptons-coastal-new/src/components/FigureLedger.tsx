import Link from 'next/link'
import { type Article } from '@/lib/supabase'
import { headlineFigure } from '@/lib/figures'
import { articleHref, formatDate } from '@/components/ArticleCard'
import SectionHeading from '@/components/SectionHeading'

/**
 * "By the numbers": stories whose own headline states a dollar figure, set
 * as very large numerals on the pale stone band. Renders nothing when fewer
 * than three stories qualify.
 */
export default function FigureLedger({ articles, limit = 5 }: { articles: Article[]; limit?: number }) {
  const figures = articles
    .map((article) => ({ article, figure: headlineFigure(article.title) }))
    .filter((x): x is { article: Article; figure: string } => !!x.figure)
    .slice(0, limit)

  if (figures.length < 3) return null

  return (
    <section className="on-stone bg-stone text-night">
      <div className="mx-auto max-w-page px-6 py-16 lg:px-12 lg:py-32">
        <SectionHeading title="By the numbers" note="The figure behind each story." onStone />
        <ul>
          {figures.map(({ article, figure }) => (
            <li key={article.id} className="border-b border-night/20">
              <Link
                href={articleHref(article)}
                className="ledger-row group grid items-baseline gap-x-12 gap-y-4 py-9 hover:bg-night hover:px-6 hover:text-stone lg:grid-cols-12 lg:py-11 lg:hover:px-10"
              >
                <span className="leading-[0.9] tracking-[-0.04em] lg:col-span-5" style={{ fontSize: 'clamp(3.5rem, 8.4vw, 8rem)' }}>
                  {figure}
                </span>
                <span className="lg:col-span-7">
                  <span className="label flex flex-wrap gap-x-4 gap-y-2 opacity-60">
                    <span>{article.category_name}</span>
                    <span>{article.location}</span>
                  </span>
                  <span className="title-1 mt-4 block max-w-3xl">{article.title}</span>
                  <span className="mt-5 flex flex-wrap items-center gap-x-10 gap-y-3">
                    <span className="cta">Read the story</span>
                    <span className="text-[0.9375rem] italic opacity-60">{formatDate(article.published_at)}</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
