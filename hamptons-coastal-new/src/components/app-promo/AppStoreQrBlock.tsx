const APP_STORE_URL = 'https://apps.apple.com/app/id6759401604'

// Desktop: QR code (generated locally, served from this site) plus Apple's official black
// "Download on the App Store" badge. Phones and small tablets: just the badge, which opens the App Store.
export default function AppStoreQrBlock({ align = 'left' }: { align?: 'left' | 'center' }) {
  return (
    <div className={`flex items-center gap-5 ${align === 'center' ? 'justify-center' : ''}`}>
      <a
        href={APP_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Hamptons Coastal on the App Store"
        className="hidden shrink-0 overflow-hidden rounded-md bg-white lg:block"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/app-store-qr.svg" alt="QR code for the Hamptons Coastal app on the App Store" width={112} height={112} className="block h-28 w-28" />
      </a>
      <div>
        <p className="mb-3 hidden text-[0.9375rem] leading-snug text-snow/70 lg:block">Scan with your iPhone to get the app</p>
        <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Download on the App Store" className="inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/app-store-badge.svg" alt="Download on the App Store" width={135} height={45} className="block h-[45px] w-[135px]" />
        </a>
      </div>
    </div>
  )
}
