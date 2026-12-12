import { morningBriefIndexResponse } from '@/lib/briefShell'
import { fallbackRedirect, fetchWebAppHtml } from '@/lib/webShell'

export const dynamic = 'force-dynamic'

// The Morning Brief archive: the web app's own page with its own link preview tags.
export async function GET() {
  const html = await fetchWebAppHtml()
  if (!html) return fallbackRedirect('/morning-brief')
  return morningBriefIndexResponse(html)
}
