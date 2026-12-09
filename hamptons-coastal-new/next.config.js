/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'tfzkenrmzoxrkdntkada.supabase.co' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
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
