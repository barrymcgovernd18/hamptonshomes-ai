import { listingResponse } from '@/lib/listingShell'

// Served on every request: the web app page it wraps changes with each web app deploy.
export const dynamic = 'force-dynamic'

export async function GET(req: Request, { params }: { params: { id: string } }) {
  return listingResponse(params.id, false, new URL(req.url).searchParams.get('a'))
}
