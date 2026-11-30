import Link from 'next/link'
import Image from 'next/image'
import { Article, slugify } from '@/lib/supabase'
import { displayPhoto } from '@/lib/photos'

export function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function articleHref(article: Article) {
  return `/articles/${slugify(article.title)}?id=${article.id}`
}

const SHADE =
  'linear-gradient(to top, rgba(28,29,31,0.97) 0%, rgba(28,29,31,0.78) 30%, rgba(28,29,31,0.22) 62%, rgba(28,29,31,0.6) 100%)'

/**
 * Opens the home and market pages. With a real photograph it fills the
 * screen; without one the story is set in large type on black.
 */
export function HeroStory({ article, kicker }: { article: Article; kicker?: string }) {
  const photo = displayPhoto(article.image_url)
  const Title = kicker ? 'h2' : 'h1'

  return (
    <section
      className={`relative flex items-end overflow-hidden ${photo ? 'min-h-[40rem] bg-night' : 'bg-ink-deep pt-[4.75rem]'}`}
      style={photo ? { height: '100svh' } : undefined}
    >
      {photo && (
        <>
          <Image src={photo} alt="" fill priority className="hero-photo object-cover" sizes="100vw" />
          <div className="absolute inset-0" style={{ background: SHADE }} />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to right, rgba(28,29,31,0.72) 0%, rgba(28,29,31,0.3) 55%, rgba(28,29,31,0) 85%)' }}
          />
        </>
      )}

      <div className={`relative mx-auto w-full max-w-page px-6 pb-14 lg:px-12 lg:pb-24 ${photo ? '' : 'pt-20 lg:pt-32'}`}>
        {kicker && <h1 className="display-1 mb-10 lg:mb-14">{kicker}</h1>}
        <Link href={articleHref(article)} className="group block max-w-5xl">
          <p className="label flex flex-wrap items-center gap-x-4 gap-y-2 text-tide">
            <span className="h-px w-12 bg-tide" aria-hidden="true" />
            {article.category_name}
            {!kicker && <span className="text-snow/55">{article.location}</span>}
          </p>
          <Title className={`mt-7 ${kicker ? 'title-1' : 'display-1'}`}>{article.title}</Title>
          <p className="lede mt-7 line-clamp-3 max-w-2xl text-snow/70">{article.excerpt}</p>
          <p className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-4">
            <span className="cta text-snow">Read the story</span>
            <span className="meta">
              {formatDate(article.published_at)}, {article.reading_time} minute read
            </span>
          </p>
        </Link>
      </div>
    </section>
  )
}

function Kicker({ article }: { article: Article }) {
  return (
    <p className="label flex flex-wrap gap-x-4 gap-y-2 text-snow/50">
      <span className="text-tide">{article.category_name}</span>
      <span>{article.location}</span>
    </p>
  )
}

/** Large story. Carries a wide photograph when the article has a real one. */
export function ArticleFeature({ article }: { article: Article }) {
  const photo = displayPhoto(article.image_url)

  return (
    <Link href={articleHref(article)} className="group block">
      {photo && (
        <div className="relative mb-8 aspect-[3/2] overflow-hidden bg-panel">
          <Image src={photo} alt="" fill className="photo" sizes="(max-width: 1024px) 100vw, 58vw" />
        </div>
      )}
      <Kicker article={article} />
      <h3 className={`mt-5 ${photo ? 'title-1' : 'display-2'}`}>{article.title}</h3>
      <p className="lede mt-5 line-clamp-3 max-w-2xl text-snow/65">{article.excerpt}</p>
      <p className="mt-7 flex flex-wrap items-center gap-x-10 gap-y-3">
        <span className="cta text-snow">Read the story</span>
        <span className="meta">{formatDate(article.published_at)}</span>
      </p>
    </Link>
  )
}

/** Headline in a ruled list, with a small photograph when there is a real one. */
export function ArticleRow({ article }: { article: Article }) {
  const photo = displayPhoto(article.image_url)

  return (
    <Link href={articleHref(article)} className="group flex items-start gap-6 border-t border-rule py-8">
      <div className="min-w-0 flex-1">
        <Kicker article={article} />
        <h3 className="title-2 mt-4 decoration-snow/40 decoration-1 underline-offset-[6px] group-hover:underline">
          {article.title}
        </h3>
        <p className="meta mt-4">{formatDate(article.published_at)}</p>
      </div>
      {photo && (
        <div className="relative h-28 w-28 shrink-0 overflow-hidden bg-panel sm:h-36 sm:w-44">
          <Image src={photo} alt="" fill className="photo" sizes="176px" />
        </div>
      )}
    </Link>
  )
}

/** Grid card. Photograph above the headline, or a ruled type-only card. */
export function ArticleCard({ article }: { article: Article }) {
  const photo = displayPhoto(article.image_url)

  return (
    <Link href={articleHref(article)} className={`group flex h-full flex-col ${photo ? '' : 'border-t border-snow/40 pt-7'}`}>
      {photo && (
        <div className="relative mb-7 aspect-[3/2] overflow-hidden bg-panel">
          <Image src={photo} alt="" fill className="photo" sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" />
        </div>
      )}
      <Kicker article={article} />
      <h3 className="title-2 mt-4 decoration-snow/40 decoration-1 underline-offset-[6px] group-hover:underline">
        {article.title}
      </h3>
      <p className={`mt-4 text-[1.0625rem] leading-relaxed text-snow/60 ${photo ? 'line-clamp-2' : 'line-clamp-4'}`}>
        {article.excerpt}
      </p>
      <p className="meta mt-auto pt-6">{formatDate(article.published_at)}</p>
    </Link>
  )
}

/** Tall panel for one market: a real photograph if the market has one, plain if not. */
export function MarketPanel({
  name,
  slug,
  headline,
  photo,
}: {
  name: string
  slug: string
  headline?: string
  photo?: string | null
}) {
  return (
    <Link
      href={`/markets/${slug}`}
      className="group relative flex aspect-[3/4] w-[80vw] shrink-0 snap-start flex-col justify-end overflow-hidden border border-rule bg-ink-deep p-7 sm:w-[46vw] lg:aspect-[2/3] lg:w-auto lg:p-9"
    >
      {photo && (
        <>
          <Image src={photo} alt="" fill className="photo" sizes="(max-width: 1024px) 80vw, 25vw" />
          <div className="absolute inset-0" style={{ background: SHADE }} />
        </>
      )}
      <div className="relative">
        <h3 className="title-1">{name}</h3>
        {headline && <p className="mt-5 line-clamp-3 text-[1.0625rem] leading-snug text-snow/65">{headline}</p>}
        <p className="cta mt-8 text-snow">View market</p>
      </div>
    </Link>
  )
}
