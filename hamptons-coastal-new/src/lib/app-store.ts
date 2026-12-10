// ---------------------------------------------------------------------------
// LAUNCH SWITCH for the "get the app" prompts on the website.
//
// The new Hamptons Coastal app is on TestFlight only, so until it is live on
// the App Store the prompts say "Coming soon to the App Store" and offer a
// "Get notified" sign-up.
//
// To switch everything to the App Store at launch, do ONE of these:
//   1. Set the Vercel env var APP_STORE_ID to the numeric App Store id
//      (for example 6759401604) for Production, then redeploy; or
//   2. Put the numeric id in APP_STORE_ID_FALLBACK below and deploy.
//
// When set, the top banner and the listing page CTA become "Get the app"
// links to the App Store, and listing pages add
// <meta name="apple-itunes-app" content="app-id=...">.
// ---------------------------------------------------------------------------

const APP_STORE_ID_FALLBACK = ''

function readAppStoreId(): string {
  const raw = (process.env.APP_STORE_ID || process.env.NEXT_PUBLIC_APP_STORE_ID || APP_STORE_ID_FALLBACK).trim()
  return /^\d{6,12}$/.test(raw) ? raw : ''
}

export const APP_STORE_ID = readAppStoreId()
export const APP_STORE_URL = APP_STORE_ID ? `https://apps.apple.com/app/id${APP_STORE_ID}` : ''
export const APP_IS_LIVE = APP_STORE_ID !== ''
