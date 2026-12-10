import Link from 'next/link'
import { MARKETS } from '@/lib/supabase'
import AppStoreQrBlock from '@/components/app-promo/AppStoreQrBlock'

const item = 'text-[1.0625rem] text-snow/70 transition-colors hover:text-snow'

export default function Footer({ showListings = false }: { showListings?: boolean }) {
  return (
    <footer className="border-t border-rule bg-night text-snow">
      <div className="mx-auto max-w-page px-6 lg:px-12">
        <div className="border-b border-rule py-16 text-center lg:py-20">
          <p className="text-xl uppercase tracking-[0.34em] sm:text-3xl">Hamptons Coastal</p>
          <p className="mx-auto mt-6 max-w-md text-lg italic leading-relaxed text-snow/65">
            Luxury real estate news and market intelligence for the Hamptons.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-14 md:grid-cols-4">
          <div className="min-w-0">
            <h2 className="label text-tide">{MARKETS.length === 1 ? 'Market' : 'Markets'}</h2>
            <ul className="mt-6 space-y-3.5">
              {MARKETS.map((market) => (
                <li key={market.id}>
                  <Link href={`/markets/${market.slug}`} className={item}>{market.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h2 className="label text-tide">Read</h2>
            <ul className="mt-6 space-y-3.5">
              <li><Link href="/articles" className={item}>All articles</Link></li>
              {showListings && <li><Link href="/listings" className={item}>Listings</Link></li>}
              <li><Link href="/about" className={item}>About</Link></li>
            </ul>
          </div>

          <div className="min-w-0">
            <h2 className="label text-tide">The app</h2>
            <ul className="mt-6 space-y-3.5">
              <li><Link href="/download" className={item}>Get the app</Link></li>
              <li><Link href="/support" className={item}>Support</Link></li>
            </ul>
            <div className="mt-7">
              <AppStoreQrBlock />
            </div>
          </div>

          <div className="min-w-0">
            <h2 className="label text-tide">Contact</h2>
            <ul className="mt-6 space-y-3.5">
              <li><a href="mailto:info@hamptonscoastal.com" className={`${item} break-all`}>info@hamptonscoastal.com</a></li>
              <li><a href="https://instagram.com/hamptons.coastal" target="_blank" rel="noopener noreferrer" className={item}>Instagram</a></li>
              <li><a href="https://twitter.com/hamptonscoastal" target="_blank" rel="noopener noreferrer" className={item}>X</a></li>
              <li><a href="https://linkedin.com/in/hamptons-coastal-52179a3b1" target="_blank" rel="noopener noreferrer" className={item}>LinkedIn</a></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-rule py-7 text-sm text-snow/50 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Hamptons Coastal LLC. All rights reserved.</p>
          <p className="flex gap-7">
            <Link href="/privacy" className="hover:text-snow">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-snow">Terms of Use</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
