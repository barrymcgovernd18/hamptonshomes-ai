// Shared links open the Hamptons Coastal web app. A link preview (iMessage, WhatsApp, Slack, Facebook, X,
// Google) reads the page head, so these routes fetch the web app's own index.html and write the shared item's
// title, description, photo and canonical into it before sending it. Everyone gets the same document.
// There is no user-agent switching.
import { siteGraphJsonLd } from '@/lib/schema'

export const SITE = 'https://hamptonscoastal.com'
export const WEB_APP_ORIGIN = 'https://hc-webapp-preview.vercel.app'
export const APP_ID = '6759401604'
export const BRAND_IMAGE = `${SITE}/og-hc-logo-v2.png`

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
export const escText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** A real photo URL: https, not EELI, not a stock image. */
export function realPhoto(u?: string | null): string | null {
  const t = (u || '').trim()
  if (!/^https?:\/\//i.test(t)) return null
  if (/eastendli\.com|unsplash\.com/i.test(t)) return null
  return t
}

export async function fetchWebAppHtml(): Promise<string | null> {
  // Never cached: the page names the current JavaScript bundle, which changes with every web app deploy.
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(`${WEB_APP_ORIGIN}/index.html`, { cache: 'no-store' })
      if (r.ok) {
        const html = await r.text()
        if (html.includes('<head>') && html.includes('</head>')) return html
      }
    } catch {
      // try once more
    }
  }
  return null
}

export type Head = {
  title: string
  description: string
  image: string
  imageAlt?: string
  ogType?: string
  robots?: string
  jsonLd?: object
  /** Share-card title when it should differ from the page title. */
  ogTitle?: string
  noscript?: string
  /** Runs before the web app starts: for an address the app screen lives at under a different path. */
  bootPath?: string
  /** Address the Smart App Banner hands to the app (defaults to the canonical). */
  appArgument?: string
}

export function injectHead(html: string, canonical: string, h: Head): string {
  let out = html
  out = out.replace(/<title>[\s\S]*?<\/title>/i, '')
  out = out.replace(/<meta\s+(?:property|name)="(?:og:[^"]*|twitter:[^"]*|description|robots|apple-itunes-app)"[^>]*>/gi, '')
  out = out.replace(/<link\s+rel="canonical"[^>]*>/gi, '')
  // The web app points the canonical at whatever path it was opened on. Here it is the shared item's own address.
  out = out.replace(/<script>\s*\/\/ One canonical address per screen[\s\S]*?<\/script>/i, '')
  const brand = h.image === BRAND_IMAGE
  const tags = [
    `<title>${escText(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    h.robots ? `<meta name="robots" content="${h.robots}" />` : '',
    `<meta property="og:type" content="${h.ogType || 'website'}" />`,
    `<meta property="og:site_name" content="Hamptons Coastal" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<meta property="og:title" content="${esc(h.ogTitle || h.title)}" />`,
    `<meta property="og:description" content="${esc(h.description)}" />`,
    `<meta property="og:image" content="${esc(h.image)}" />`,
    h.imageAlt ? `<meta property="og:image:alt" content="${esc(h.imageAlt)}" />` : '',
    brand ? `<meta property="og:image:width" content="2400" /><meta property="og:image:height" content="1260" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(h.ogTitle || h.title)}" />`,
    `<meta name="twitter:description" content="${esc(h.description)}" />`,
    `<meta name="twitter:image" content="${esc(h.image)}" />`,
    `<meta name="apple-itunes-app" content="app-id=${APP_ID}, app-argument=${esc(h.appArgument || canonical)}" />`,
    h.jsonLd ? `<script type="application/ld+json">${JSON.stringify(h.jsonLd).replace(/</g, '\\u003c')}</script>` : '',
    // Who and what Hamptons Coastal is (organization, website, iOS app), on every page. Not shown to visitors.
    `<script type="application/ld+json">${JSON.stringify(siteGraphJsonLd()).replace(/</g, '\\u003c')}</script>`,
    `<link rel="alternate" type="text/plain" href="${SITE}/llms.txt" title="Hamptons Coastal for AI assistants" />`,
    h.bootPath ? `<script>try{history.replaceState(null,'',${JSON.stringify(h.bootPath).replace(/</g, '\\u003c')}+location.search+location.hash)}catch(e){}</script>` : '',
  ].filter(Boolean)
  out = out.replace('<head>', `<head>\n    ${tags.join('\n    ')}`)
  if (h.noscript) {
    // The real <body> tag, after </head>: the early error reporter's comment in the head also contains the text "<body>".
    const headEnd = out.indexOf('</head>')
    const head = headEnd >= 0 ? out.slice(0, headEnd) : ''
    const rest = headEnd >= 0 ? out.slice(headEnd) : out
    out = head + rest.replace(/<body[^>]*>/i, (m) => `${m}\n<noscript>${h.noscript}</noscript>`)
  }
  return out
}

export const HTML_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  // Not cached at the edge: the page names the current web app bundle.
  'Cache-Control': 'public, max-age=0, must-revalidate',
}

export function fallbackRedirect(path: string): Response {
  // The web app host did not answer twice: send the person straight to it so the link still opens.
  return Response.redirect(`${WEB_APP_ORIGIN}${path}`, 307)
}
