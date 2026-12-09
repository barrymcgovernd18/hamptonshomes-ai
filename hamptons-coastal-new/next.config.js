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
  async redirects() {
    return [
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
