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
      <div className="mx-auto max-w-page px-6 py-12 lg:px-12 lg:py-24">
        <SectionHeading title="By the numbers" note="The figure behind each story." onStone />
        <ul>
          {figures.map(({ article, figure }, i) => (
            <li key={article.id} className={`border-b border-night/20 ${i >= 3 ? 'hidden md:block' : ''}`}>
              <Link
                href={articleHref(article)}
                className="ledger-row group grid grid-cols-[6.5rem_1fr] items-baseline gap-x-5 py-5 md:grid-cols-12 md:gap-x-12 md:py-8"
              >
                <span
                  className="leading-none tracking-[-0.03em] md:col-span-4"
                  style={{ fontSize: 'clamp(1.625rem, 5vw, 4.75rem)' }}
                >
                  {figure}
                </span>
                <span className="md:col-span-8">
                  <span className="label hidden gap-x-4 opacity-60 md:flex">
                    <span>{article.category_name}</span>
                    <span>{article.location}</span>
                  </span>
                  <span className="line-clamp-2 text-[1.0625rem] leading-snug md:mt-3 md:max-w-3xl md:text-[1.625rem]">
                    {article.title}
                  </span>
                  <span className="mt-1.5 block text-sm italic opacity-60 md:mt-3 md:text-[0.9375rem]">
                    {article.location}, {formatDate(article.published_at)}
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
