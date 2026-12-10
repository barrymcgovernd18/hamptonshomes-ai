'use client'

import { useAppPromo } from './AppPromoProvider'

// Prominent "Get the Hamptons Coastal app" block on a shared listing page,
// next to the price and the contact button.
export default function ListingAppCta({
  subject,
  variant,
}: {
  subject: string
  variant: 'mobile' | 'sidebar'
}) {
  const { isLive, appStoreUrl, openNotify } = useAppPromo()
  const placement = variant === 'sidebar' ? 'listing_sidebar' : 'listing_cta'

  const appButton = isLive ? (
    <a href={appStoreUrl} target="_blank" rel="noopener noreferrer" className="hc-app-button block w-full text-center">
      Get the app
    </a>
  ) : (
    <button type="button" onClick={() => openNotify(placement)} className="hc-app-button w-full">
      Get notified
    </button>
  )

  return (
    <div className={`hc-app-theme border border-[rgba(201,203,209,0.2)] bg-[#1C1C1C] text-[#E4E5E9] ${variant === 'sidebar' ? 'p-8' : 'p-6'}`}>
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/app-icon.png"
          alt="Hamptons Coastal app icon"
          width={56}
          height={56}
          className="h-14 w-14 shrink-0 rounded-[13px] border border-[rgba(201,203,209,0.2)]"
        />
        <p className="whitespace-nowrap border border-[rgba(201,203,209,0.35)] px-3 py-2 text-[0.625rem] uppercase leading-snug tracking-[0.16em] text-[#C9CBD1]">
          {isLive ? 'On the App Store' : 'Coming soon to the App Store'}
        </p>
      </div>
      <p className="mt-5 text-[1.625rem] leading-[1.15] text-[#E4E5E9]">Get the Hamptons<br />Coastal app</p>
      <p className="mt-5 text-[0.9375rem] leading-relaxed text-[#C9CBD1]">
        See every photo, save the homes you love, and follow new listings, price changes and market reports across the Hamptons.
      </p>
      <div className="mt-6">{appButton}</div>
      <a
        href={`mailto:info@hamptonscoastal.com?subject=${subject}`}
        className="mt-3 block w-full border border-[rgba(201,203,209,0.35)] px-6 py-4 text-center text-[0.75rem] uppercase tracking-[0.2em] text-[#E4E5E9] transition-colors hover:bg-[#141414]"
      >
        Ask about this property
      </a>
    </div>
  )
}
