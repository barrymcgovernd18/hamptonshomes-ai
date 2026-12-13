import { pageShellResponse } from '@/lib/pageShells'

export const dynamic = 'force-dynamic'

// The Morning Brief archive: the web app's own page with its own title, description, link preview tags and a no-script list of recent editions.
export async function GET() {
  return pageShellResponse('morning-brief')
}
