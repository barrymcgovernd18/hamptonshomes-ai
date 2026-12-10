'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { MARKETS } from '@/lib/supabase'

export default function Header({ showListings = false }: { showListings?: boolean }) {
  const pathname = usePathname() || '/'
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // These pages open with a full-width photograph, so the header sits on top of it.
  const hasHero = pathname === '/' || pathname.startsWith('/markets/')
  const overPhoto = hasHero && !scrolled && !menuOpen

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const right = [
    { href: '/articles', label: 'Articles' },
    ...(showListings ? [{ href: '/listings', label: 'Listings' }] : []),
    { href: '/about', label: 'About' },
  ]

  const tone = 'text-snow'
  const navLink = `label transition-opacity hover:opacity-60 ${tone}`

  return (
    <>
      <header
        className={`hc-app-offset-top fixed inset-x-0 z-50 transition-colors duration-500 ${
          overPhoto
            ? 'border-b border-transparent bg-transparent'
            : menuOpen
              ? 'border-b border-rule bg-night'
              : 'border-b border-rule bg-night/85 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto grid h-[4.75rem] max-w-page grid-cols-[1fr_auto_1fr] items-center gap-6 px-6 lg:px-12">
          <nav className="hidden items-center gap-7 lg:flex xl:gap-9" aria-label="Markets">
            {MARKETS.map((market) => (
              <Link key={market.id} href={`/markets/${market.slug}`} className={navLink}>
                {market.name}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className={`label -ml-2 flex items-center gap-3 justify-self-start p-2 lg:hidden ${tone}`}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
          >
            <span className="flex w-6 flex-col gap-[5px]" aria-hidden="true">
              <span className={`h-px w-full bg-current transition-transform duration-300 ${menuOpen ? 'translate-y-[3px] rotate-45' : ''}`} />
              <span className={`h-px w-full bg-current transition-transform duration-300 ${menuOpen ? '-translate-y-[3px] -rotate-45' : ''}`} />
            </span>
            <span className="hidden sm:inline">{menuOpen ? 'Close' : 'Menu'}</span>
            <span className="sr-only sm:hidden">{menuOpen ? 'Close menu' : 'Open menu'}</span>
          </button>

          <Link
            href="/"
            className={`whitespace-nowrap text-center text-[0.9375rem] uppercase tracking-[0.3em] sm:text-xl sm:tracking-[0.34em] ${tone}`}
          >
            Hamptons Coastal
          </Link>

          <div className="flex items-center justify-end gap-8">
            <nav className="hidden items-center gap-7 lg:flex xl:gap-9" aria-label="Site">
              {right.map((link) => (
                <Link key={link.href} href={link.href} className={navLink}>
                  {link.label}
                </Link>
              ))}
            </nav>
            <Link
              href="/download"
              className="label hidden border border-snow/50 px-6 py-3.5 text-snow transition-colors hover:bg-snow hover:text-night sm:inline-block"
            >
              Get the app
            </Link>
          </div>
        </div>
      </header>

      {/* Full-screen menu for phones and tablets */}
      {menuOpen && (
        <div id="site-menu" className="hc-app-offset-top hc-app-offset-pt fixed inset-x-0 bottom-0 z-40 overflow-y-auto bg-night pt-[4.75rem] text-snow lg:hidden">
          <nav className="mx-auto flex min-h-full max-w-page flex-col px-6 pb-10 pt-10" aria-label="Main">
            <p className="label text-tide">Markets</p>
            <ul className="mt-5">
              {MARKETS.map((market) => (
                <li key={market.id} className="border-b border-rule">
                  <Link href={`/markets/${market.slug}`} className="block py-5 text-[2.25rem] leading-tight">
                    {market.name}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-10 space-y-5">
              {right.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-2xl text-snow/80">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/download" className="button-light mt-auto block text-center">
              Get the app
            </Link>
          </nav>
        </div>
      )}

      {/* Pages without a hero photograph start below the fixed header */}
      {!hasHero && <div className="hc-app-offset-header" aria-hidden="true" />}
    </>
  )
}
