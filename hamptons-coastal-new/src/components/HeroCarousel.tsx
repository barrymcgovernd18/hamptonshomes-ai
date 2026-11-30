'use client'

/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { useEffect, useState } from 'react'

export interface HeroSlide {
  id: string
  href: string
  title: string
  excerpt: string
  category: string
  location: string
  date: string
  photo: string | null
}

const SECONDS = 8

/**
 * Full-screen opening. The lead stories take turns: each photograph drifts
 * in slowly while its headline rises, and the index along the bottom shows
 * what is coming and lets the reader jump.
 */
export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || slides.length < 2) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const timer = window.setTimeout(() => setActive((active + 1) % slides.length), SECONDS * 1000)
    return () => window.clearTimeout(timer)
  }, [active, paused, slides.length])

  if (slides.length === 0) return <div className="h-[4.75rem]" />
  const slide = slides[active]

  return (
    <section
      className="relative flex min-h-[42rem] flex-col justify-end overflow-hidden bg-night"
      style={{ height: '100svh' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Lead stories"
    >
      {slides.map((s, i) =>
        s.photo ? (
          <img
            key={s.id}
            src={s.photo}
            alt=""
            data-active={i === active}
            className="slide-photo absolute inset-0 h-full w-full object-cover"
            loading={i === 0 ? 'eager' : 'lazy'}
          />
        ) : null
      )}
      <div
        className="absolute inset-0"
        style={{
          background: slide.photo
            ? 'linear-gradient(to top, rgba(20,21,23,0.96) 0%, rgba(20,21,23,0.7) 34%, rgba(20,21,23,0.15) 64%, rgba(20,21,23,0.55) 100%), linear-gradient(to right, rgba(20,21,23,0.7) 0%, rgba(20,21,23,0.2) 55%, rgba(20,21,23,0) 85%)'
            : 'radial-gradient(120% 90% at 85% 10%, #3A3B40 0%, #1C1D1F 60%)',
        }}
      />

      <div className="relative mx-auto w-full max-w-page px-6 lg:px-12">
        <Link key={slide.id} href={slide.href} className="rise group block max-w-5xl pb-10 lg:pb-16">
          <p className="label flex flex-wrap items-center gap-x-4 gap-y-2 text-tide">
            <span className="h-px w-12 bg-tide" aria-hidden="true" />
            {slide.category}
            <span className="text-snow/55">{slide.location}</span>
          </p>
          <h1 className="display-1 mt-7">{slide.title}</h1>
          <p className="lede mt-7 line-clamp-2 max-w-2xl text-snow/70">{slide.excerpt}</p>
          <p className="mt-9 flex flex-wrap items-center gap-x-10 gap-y-4">
            <span className="cta text-snow">Read the story</span>
            <span className="meta">{slide.date}</span>
          </p>
        </Link>

        {slides.length > 1 && (
          <ol className="grid gap-x-8 border-t border-snow/15 pb-7 lg:pb-9" style={{ gridTemplateColumns: `repeat(${slides.length}, minmax(0, 1fr))` }}>
            {slides.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-current={i === active ? 'true' : undefined}
                  aria-label={`Story ${i + 1} of ${slides.length}: ${s.title}`}
                  className={`group block w-full pt-5 text-left transition-opacity ${i === active ? 'opacity-100' : 'opacity-45 hover:opacity-80'}`}
                >
                  <span className="relative -mt-5 mb-5 block h-px w-full">
                    {i === active && (
                      <span
                        key={`${active}-${paused}`}
                        className="progress-fill absolute inset-0 bg-snow"
                        style={{ animationDuration: `${SECONDS}s`, animationPlayState: paused ? 'paused' : 'running' }}
                      />
                    )}
                  </span>
                  <span className="label text-tide">
                    {String(i + 1).padStart(2, '0')}
                    <span className="hidden sm:inline"> &nbsp;{s.category}</span>
                  </span>
                  <span className="mt-3 hidden text-[1.0625rem] leading-snug text-snow lg:line-clamp-2">{s.title}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
