import { articleResponse } from '@/lib/articleShell'

export const dynamic = 'force-dynamic'

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  return articleResponse(params.id, params.id, false)
}
