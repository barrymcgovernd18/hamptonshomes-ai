import Image from 'next/image'
import { getArticles, MARKETS, type Article } from '@/lib/supabase'
import { fetchListings, LISTING_BROKERAGE_NAME } from '@/lib/api'
import { displayPhoto } from '@/lib/photos'
import { ArticleFeature, ArticleRow, ArticleCard, articleHref, formatDate } from '@/components/ArticleCard'
import HeroCarousel, { type HeroSlide } from '@/components/HeroCarousel'
import MarketsIndex from '@/components/MarketsIndex'
import Ticker from '@/components/Ticker'
import { ListingCard } from '@/components/ListingCard'
import SectionHeading from '@/components/SectionHeading'
import FigureLedger from '@/components/FigureLedger'

export const revalidate = 300

const hasPhoto = (a: Article) => !!displayPhoto(a.image_url)

export default async function HomePage() {
  const [latest, listings, ...byMarket] = await Promise.all([
    getArticles({ limit: 40 }),
    fetchListings({ limit: 2 }),
    ...MARKETS.map((market) => getArticles({ market: market.slug, limit: 12 })),
  ])

  // Hero: the newest stories with real property photographs take turns.
  // If there are fewer than three, the newest other stories fill in as type.
  // Each photograph appears once, even when two stories share it.
  const seenPhotos = new Set<string>()
  const withPhoto = latest
    .filter((a) => {
      const photo = displayPhoto(a.image_url)
      if (!photo || seenPhotos.has(photo)) return false
      seenPhotos.add(photo)
      return true
    })
    .slice(0, 4)
  const heroStories =
    withPhoto.length >= 3
      ? withPhoto
      : [...withPhoto, ...latest.filter((a) => !withPhoto.includes(a)).slice(0, 3 - withPhoto.length)]
  const slides: HeroSlide[] = heroStories.map((a) => ({
    id: a.id,
    href: articleHref(a),
    title: a.title,
    excerpt: a.excerpt,
    category: a.category_name,
    location: a.location,
    date: `${formatDate(a.published_at)}, ${a.reading_time} minute read`,
    photo: displayPhoto(a.image_url),
  }))
  const heroIds = new Set(heroStories.map((a) => a.id))

  const remaining = latest.filter((a) => !heroIds.has(a.id))
  const feature = remaining.find(hasPhoto) || remaining[0]
  const rest = remaining.filter((a) => a.id !== feature?.id)
  const side = rest.slice(0, 4)
  const row = rest.slice(4, 7).sort((a, b) => Number(hasPhoto(b)) - Number(hasPhoto(a)))

  const markets = MARKETS.map((market, i) => ({
    name: market.name,
    slug: market.slug,
    photo: byMarket[i].map((a) => displayPhoto(a.image_url)).find(Boolean) || null,
    headlines: byMarket[i].slice(0, 3).map((a) => ({
      href: articleHref(a),
      title: a.title,
      date: formatDate(a.published_at),
    })),
  }))

  const phonePhoto = heroStories[0] ? displayPhoto(heroStories[0].image_url) : null

  return (
    <>
      <HeroCarousel slides={slides} />

      <Ticker
        items={latest.slice(0, 10).map((a) => ({ href: articleHref(a), title: a.title, location: a.location }))}
      />

      <FigureLedger articles={latest} />

      {/* Latest */}
      <section className="mx-auto max-w-page px-6 py-16 lg:px-12 lg:py-32">
        <SectionHeading title="Latest" href="/articles" linkLabel="All articles" />
        {feature ? (
          <>
            <div className="mt-12 grid gap-x-20 gap-y-14 lg:mt-16 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <ArticleFeature article={feature} />
              </div>
              <div className="lg:col-span-5">
                <div className="border-b border-rule lg:-mt-8">
                  {side.map((article) => (
                    <ArticleRow key={article.id} article={article} />
                  ))}
                </div>
              </div>
            </div>
            {row.length > 0 && (
              <div className="mt-20 grid grid-cols-1 gap-x-14 gap-y-16 md:grid-cols-3 lg:mt-28">
                {row.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="lede mt-12 text-snow/70">New articles are on the way.</p>
        )}
      </section>

      {/* Markets */}
      <section className="on-stone bg-stone text-night">
        <div className="mx-auto max-w-page px-6 py-16 lg:px-12 lg:py-32">
          <p className="label text-night/55">{MARKETS.length === 1 ? 'The market' : `${MARKETS.length} markets`}</p>
          <div className="mt-8 border-t border-night/20 lg:mt-10">
            <MarketsIndex markets={markets} />
          </div>
        </div>
      </section>

      {/* Listings: Hedgerow Exclusive Properties only */}
      {listings.length > 0 && (
        <section className="mx-auto max-w-page px-6 py-16 lg:px-12 lg:py-32">
          <SectionHeading
            title="Listings"
            note={`From ${LISTING_BROKERAGE_NAME}.`}
            href="/listings"
            linkLabel="All listings"
          />
          <div className="mt-12 grid grid-cols-1 gap-x-14 gap-y-16 md:grid-cols-2 lg:mt-16">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </section>
      )}

      {/* The app */}
      <section className="border-t border-rule bg-panel">
        <div className="mx-auto grid max-w-page items-center gap-x-16 gap-y-14 px-6 py-16 lg:grid-cols-2 lg:px-12 lg:py-32">
          <div>
            <p className="label text-tide">The Hamptons Coastal app</p>
            <h2 className="display-2 mt-7 text-snow">Market intelligence, anywhere.</h2>
            <p className="lede mt-7 max-w-lg text-snow/65">
              Property valuations, interactive parcel maps and market data for the Hamptons, on your iPhone.
            </p>
            <a
              href="https://apps.apple.com/us/app/hamptons-coastal/id6759401604"
              target="_blank"
              rel="noopener noreferrer"
              className="button mt-10"
            >
              Download on the App Store
            </a>
          </div>

          {/* A phone showing today's stories */}
          <div className="flex justify-center lg:justify-end" aria-hidden="true">
            <div className="w-[18.5rem] rounded-[2.75rem] bg-ink p-2.5 ring-1 ring-snow/15">
              <div className="overflow-hidden rounded-[2.2rem] bg-night">
                <p className="pb-3 pt-6 text-center text-[0.5625rem] uppercase tracking-[0.34em] text-snow">Hamptons Coastal</p>
                {phonePhoto && (
                  <div className="relative aspect-[4/3] bg-panel">
                    <Image src={phonePhoto} alt="" fill className="object-cover" sizes="296px" />
                  </div>
                )}
                <div className="px-5 pb-7 pt-4">
                  {[...heroStories, ...latest.filter((a) => !heroIds.has(a.id))].slice(0, phonePhoto ? 3 : 5).map((article, i) => (
                    <div key={article.id} className={i === 0 ? 'pb-4' : 'border-t border-rule py-3.5'}>
                      <p className="text-[0.5rem] uppercase tracking-[0.2em] text-snow/55">{article.category_name}</p>
                      <p className={`mt-1.5 line-clamp-2 leading-snug text-snow ${i === 0 ? 'text-[1.0625rem]' : 'text-[0.8125rem]'}`}>
                        {article.title}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
