import { articleResponse } from '@/lib/articleShell'

export const dynamic = 'force-dynamic'

// Card links look like /articles/<title-slug>?id=<article id>. Shared links use /articles/<article id>.
export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const id = new URL(req.url).searchParams.get('id') || undefined
  return articleResponse(params.slug, id, true)
}
