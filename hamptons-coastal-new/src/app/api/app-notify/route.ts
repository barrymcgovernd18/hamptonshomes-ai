import { NextResponse } from 'next/server'
import { createHash } from 'crypto'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// "Get notified" sign-ups for the app launch. Writes to public.app_notify_signups
// with the service role key (server only; never sent to the browser).
// Spam protection: honeypot field, same-origin check, and a per-visitor rate limit.

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tfzkenrmzoxrkdntkada.supabase.co'
const SOURCE = 'listing_page_app_notify'
const PLACEMENTS = new Set(['banner', 'listing_cta', 'listing_sidebar'])
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const LISTING_ID_RE = /^[A-Za-z0-9_-]{1,160}$/
const RATE_WINDOW_MS = 60 * 60 * 1000
const RATE_MAX = 5

function serviceKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || ''
}

function clientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for') || ''
  return (fwd.split(',')[0] || req.headers.get('x-real-ip') || 'unknown').trim()
}

function hashIp(ip: string): string {
  // Salted with the service key so the stored value cannot be reversed by guessing IPs.
  return createHash('sha256').update(`${serviceKey()}|${ip}`).digest('hex').slice(0, 32)
}

function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin')
  if (!origin) return true // some browsers omit Origin on same-origin POSTs
  try {
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || ''
    return new URL(origin).host === host
  } catch {
    return false
  }
}

function cleanPhone(raw: string): string | null {
  const t = raw.trim()
  if (!t) return null
  const digits = t.replace(/\D/g, '')
  if (digits.length < 7 || digits.length > 15) return ''
  return t.replace(/[^\d+()\-.\s]/g, '').slice(0, 32)
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: 'Not allowed.' }, { status: 403 })

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
  }

  // Honeypot: bots fill the hidden field. Pretend success and store nothing.
  if (typeof body.company === 'string' && body.company.trim() !== '') {
    return NextResponse.json({ ok: true })
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, error: 'Please enter a valid email address.' }, { status: 400 })
  }

  const phone = cleanPhone(typeof body.phone === 'string' ? body.phone : '')
  if (phone === '') {
    return NextResponse.json({ ok: false, error: 'Please check the phone number, or leave it blank.' }, { status: 400 })
  }

  const listingRaw = typeof body.listingId === 'string' ? body.listingId.trim() : ''
  const listingId = LISTING_ID_RE.test(listingRaw) ? listingRaw : null
  const placement = typeof body.placement === 'string' && PLACEMENTS.has(body.placement) ? body.placement : null
  const pageRaw = typeof body.pagePath === 'string' ? body.pagePath.trim() : ''
  const pagePath = /^\/[A-Za-z0-9_\-/.]{0,300}$/.test(pageRaw) ? pageRaw : null

  const key = serviceKey()
  if (!key) {
    console.error('[app-notify] service role key missing')
    return NextResponse.json({ ok: false, error: 'Sign-ups are temporarily unavailable. Please try again later.' }, { status: 503 })
  }

  const supabase = createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } })
  const ipHash = hashIp(clientIp(req))

  const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString()
  const { count, error: countError } = await supabase
    .from('app_notify_signups')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .gte('created_at', since)
  if (!countError && (count ?? 0) >= RATE_MAX) {
    return NextResponse.json({ ok: false, error: 'Too many sign-ups. Please try again later.' }, { status: 429 })
  }

  const { error } = await supabase.from('app_notify_signups').insert({
    email,
    phone,
    listing_id: listingId,
    source: SOURCE,
    placement,
    page_path: pagePath,
    ip_hash: ipHash,
  })

  // 23505 = unique violation: this email already signed up for this listing. Treat as success.
  if (error && error.code !== '23505') {
    console.error('[app-notify] insert failed', error.code)
    return NextResponse.json({ ok: false, error: 'Something went wrong. Please try again.' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
