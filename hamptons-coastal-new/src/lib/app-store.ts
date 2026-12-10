// ---------------------------------------------------------------------------
// App Store link for the Hamptons Coastal app (id 6759401604, bundle
// com.hamptons-coastal.llc). The app is live on the App Store, so the website
// links straight to it: the top banner, the listing page block, the homepage
// and /download. Listing pages also carry the apple-itunes-app Smart App Banner.
//
// To change the id, update APP_STORE_ID_FALLBACK here, or set the Vercel env
// var APP_STORE_ID (which takes precedence).
// ---------------------------------------------------------------------------

const APP_STORE_ID_FALLBACK = '6759401604'

function readAppStoreId(): string {
  const raw = (process.env.APP_STORE_ID || process.env.NEXT_PUBLIC_APP_STORE_ID || APP_STORE_ID_FALLBACK).trim()
  return /^\d{6,12}$/.test(raw) ? raw : ''
}

export const APP_STORE_ID = readAppStoreId()
export const APP_STORE_URL = APP_STORE_ID
  ? `https://apps.apple.com/us/app/hamptons-coastal/id${APP_STORE_ID}`
  : 'https://apps.apple.com/us/app/hamptons-coastal/id6759401604'
