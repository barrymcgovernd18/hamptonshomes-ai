'use client'

/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { useState } from 'react'

export interface MarketEntry {
  name: string
  slug: string
  photo: string | null
  headlines: { href: string; title: string; date: string }[]
}

/**
 * The four markets as an index. On a desktop the names are set very large;
 * pointing at one brings up its latest stories alongside. On a phone each
 * market is a block with its headlines beneath.
 */
export default function MarketsIndex({ markets }: { markets: MarketEntry[] }) {
  const [active, setActive] = useState(0)
  const current = markets[active]

  return (
    <>
      {/* Desktop */}
      <div className="hidden gap-x-20 lg:grid lg:grid-cols-12">
        <ul className="col-span-7">
          {markets.map((market, i) => (
            <li key={market.slug} className="border-b border-night/15">
              <Link
                href={`/markets/${market.slug}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={`flex items-baseline justify-between gap-8 py-7 transition-all duration-500 ${
                  i === active ? 'pl-6 text-night' : 'text-night/30 hover:text-night'
                }`}
              >
                <span style={{ fontSize: 'clamp(3rem, 6.2vw, 6.25rem)' }} className="leading-none tracking-[-0.03em]">
                  {market.name}
                </span>
                <span className="label shrink-0">{market.headlines.length > 0 ? 'View market' : 'Soon'}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="col-span-5">
          <div key={current.slug} className="rise sticky top-28">
            {current.photo && (
              <div className="relative mb-8 aspect-[3/2] overflow-hidden bg-stone-deep">
                <img src={current.photo} alt="" className="absolute inset-0 h-full w-full object-cover" />
              </div>
            )}
            <p className="label text-night/55">Latest from {current.name}</p>
            <ul className="mt-5">
              {current.headlines.map((h) => (
                <li key={h.href} className="border-t border-night/15">
                  <Link href={h.href} className="group block py-5">
                    <span className="title-2 block text-night decoration-night/40 decoration-1 underline-offset-[6px] group-hover:underline">
                      {h.title}
                    </span>
                    <span className="mt-2 block text-[0.9375rem] italic text-night/55">{h.date}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Phone and tablet */}
      <ul className="lg:hidden">
        {markets.map((market) => (
          <li key={market.slug} className="border-b border-night/15 py-9">
            <Link href={`/markets/${market.slug}`} className="flex items-baseline justify-between gap-6 text-night">
              <span className="display-2">{market.name}</span>
              <span className="cta shrink-0" />
            </Link>
            <ul className="mt-5 space-y-4">
              {market.headlines.slice(0, 2).map((h) => (
                <li key={h.href}>
                  <Link href={h.href} className="block text-[1.125rem] leading-snug text-night/75">
                    {h.title}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </>
  )
}
