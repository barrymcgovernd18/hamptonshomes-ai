import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import {
  claimWelcome,
  configStatus,
  isPlaceholderEmail,
  releaseWelcome,
  sendWelcomeEmail,
} from "@/lib/reports-email/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Called by a Supabase Database Webhook on INSERT into public.report_email_signups.
// Configure the webhook with header: Authorization: Bearer <REPORTS_WEBHOOK_SECRET>
// Sends the welcome email once per address (claim on welcome_sent_at). Sends nothing unless
// REPORTS_WELCOME_ENABLED=true, so a preview deployment can be tested without emailing anyone.

function authorized(req: Request): boolean {
  const secret = process.env.REPORTS_WEBHOOK_SECRET || "";
  if (!secret) return false;
  const got = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(got);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET() {
  // Health/config check, booleans only
  return NextResponse.json({ ok: true, config: configStatus() });
}

export async function POST(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as
    | { type?: string; table?: string; record?: { email?: string } }
    | null;
  if (!body || body.type !== "INSERT" || (body.table && body.table !== "report_email_signups")) {
    return NextResponse.json({ ok: true, skipped: "not an insert" });
  }
  const email = (body.record?.email || "").trim().toLowerCase();
  if (!email || isPlaceholderEmail(email)) return NextResponse.json({ ok: true, skipped: "no email" });

  const cfg = configStatus();
  if (!cfg.enabled) return NextResponse.json({ ok: true, skipped: "welcome email disabled" });
  if (!cfg.supabaseServiceRole || !cfg.resend || !cfg.from || !cfg.unsubscribeSecret) {
    return NextResponse.json({ error: "not configured", config: cfg }, { status: 503 });
  }

  let won = false;
  try {
    won = await claimWelcome(email);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "claim failed" }, { status: 502 });
  }
  if (!won) return NextResponse.json({ ok: true, skipped: "already welcomed or unsubscribed" });

  const sent = await sendWelcomeEmail(email);
  if (!sent.ok) {
    await releaseWelcome(email);
    return NextResponse.json({ error: "send failed", status: sent.status }, { status: 502 });
  }
  return NextResponse.json({ ok: true, sent: true });
}
