const WEB_APP_ENABLED = true
const WEB_APP_ORIGIN = 'https://hc-webapp-preview.vercel.app'
// App screens and the app's static files. Admin screens are not exposed on the web.
// /morning-brief, /morning-brief/<date>, /listing/<id>, /listings/<id>, /article/<id> and /articles/<slug> are route handlers in this project: they serve the
// web app with that item's own link preview tags (src/lib/webShell.ts).
const WEB_APP_ROUTES = [
  '/_expo/:path*',
  '/assets/:path*',
  '/metadata.json',
  '/favicon.ico',
  '/saved',
  // App screens linked from More, the cart and recorded sales
  // Log in or create an account chooser (Agents & Brokerages or Personal), Dec 17
  '/login',
  '/agent-login',
  '/owner-analytics',
  '/sold/:path*',
  // Open Houses (More > Your homes > Open Houses), Dec 14
  '/open-houses',
  // Brokerage and agent listing portal (sign in, first-login password setup, listing editor, password reset), Dec 16
  '/brokerage',
  '/brokerage-setup',
  '/brokerage-edit',
  '/brokerage-reset',
  '/insights',
  '/insights/:path*',
  '/comps',
  '/parcels',
  '/more',
  '/categories',
  '/agent/:path*',
  // A shared agent cart (hamptonscoastal.com/cart/<id>) is a web app screen
  '/cart/:path*',
  '/agent-tiers',
  '/agent-dashboard',
  '/agent-license-form',
  '/agent-onboarding',
  '/alerts',
  '/bookmarks',
  '/daily-brief-all',
  '/feedback',
  '/find-vendors',
  '/hotsheet',
  '/market-alerts',
  '/market-by-hamlet',
  '/notable-transactions',
  '/notification-settings',
  '/oceanfront-analysis',
  '/referrals',
  '/saved-items',
  '/submit-listing',
  '/zoning',
  '/zoning/:path*',
  '/preview/:path*',
  '/featured-article-request',
  '/personal-article-request',
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'tfzkenrmzoxrkdntkada.supabase.co' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  async headers() {
    return [
      {
        // iOS reads this file to decide which links open the app. It must be JSON and must not redirect.
        source: '/.well-known/apple-app-site-association',
        headers: [
          { key: 'Content-Type', value: 'application/json' },
          { key: 'Cache-Control', value: 'public, max-age=3600' },
        ],
      },
    ]
  },
  async rewrites() {
    // The web app (the Expo app exported for the browser, Vercel project hc-webapp-preview) serves the
    // app screens on hamptonscoastal.com. This project keeps the pages search engines already know:
    // /articles, /articles/<slug>, /listings, /listings/<id>, /markets/*, /about, /download, /support,
    // /privacy, /terms, robots.txt, sitemap.xml and the apple-app-site-association file.
    // Set WEB_APP_ENABLED to false to bring back the old homepage.
    if (!WEB_APP_ENABLED) return []
    const app = (source) => ({ source, destination: `${WEB_APP_ORIGIN}${source}` })
    return {
      beforeFiles: [
        // Home, Reports, AI Comps and Parcels are drawn by the web app. These go through a route here that writes a
        // descriptive title, description, structured data and a no-script summary into the web app's own page first.
        { source: '/', destination: '/api/shell/home' },
        { source: '/insights', destination: '/api/shell/insights' },
        { source: '/comps', destination: '/api/shell/comps' },
        { source: '/parcels', destination: '/api/shell/parcels' },
        ...WEB_APP_ROUTES.map(app),
      ],
    }
  },
  async redirects() {
    return [
      // Old app link used in shared PDFs: the web app is the home page
      { source: '/app', destination: '/', statusCode: 308 },
      {
        source: '/about/barry-mcgovern',
        destination: '/about',
        statusCode: 301,
      },
      {
        source: '/about/barry-mcgovern/',
        destination: '/about',
        statusCode: 301,
      },
    ]
  },
}
module.exports = nextConfig
