import { pageShellResponse } from '@/lib/pageShells'

export const dynamic = 'force-dynamic'

const PAGES = ['home', 'insights', 'comps', 'parcels', 'morning-brief'] as const

// Internal: next.config.js rewrites /, /insights, /comps, /parcels and /morning-brief here. Visitors never see this address.
export async function GET(_req: Request, { params }: { params: { page: string } }) {
  const page = PAGES.find((p) => p === params.page)
  if (!page) return new Response('Not found', { status: 404 })
  return pageShellResponse(page)
}
