import { fetchEditionRow, morningBriefEditionResponse } from '@/lib/briefShell'
import { fallbackRedirect, fetchWebAppHtml } from '@/lib/webShell'

export const dynamic = 'force-dynamic'

// One Morning Brief edition by date: the web app's own page with that edition's title, dek and hero in the head.
export async function GET(_req: Request, { params }: { params: { date: string } }) {
  const [html, edition] = await Promise.all([fetchWebAppHtml(), fetchEditionRow(params.date)])
  if (!html) return fallbackRedirect(`/morning-brief/${encodeURIComponent(params.date)}`)
  return morningBriefEditionResponse(html, params.date, edition)
}
