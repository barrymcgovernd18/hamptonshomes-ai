// Server-only helpers for the reports welcome email: signed unsubscribe links, Supabase row access, Resend send.
// Runs on the website (Vercel project "web"), so it does not depend on the retired Railway backend.
import { createHmac, timingSafeEqual } from "crypto";

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "https://tfzkenrmzoxrkdntkada.supabase.co";
const TABLE = "report_email_signups";

export const SITE_URL = (process.env.REPORTS_SITE_URL || "https://www.hamptonscoastal.com").replace(/\/$/, "");

function serviceKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || "";
}

export function isPlaceholderEmail(e: string): boolean {
  return /@([a-z0-9-]+\.)*example\.(com|org|net)$/i.test(e.trim());
}

const b64u = (b: Buffer) => b.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Stateless unsubscribe token: base64url(email) + "." + HMAC-SHA256(email) */
export function makeUnsubscribeToken(email: string): string {
  const secret = process.env.REPORTS_UNSUBSCRIBE_SECRET || "";
  if (!secret) throw new Error("REPORTS_UNSUBSCRIBE_SECRET is not set");
  const e = email.trim().toLowerCase();
  const sig = b64u(createHmac("sha256", secret).update(`reports-unsubscribe:${e}`).digest());
  return `${b64u(Buffer.from(e, "utf8"))}.${sig}`;
}

export function readUnsubscribeToken(token: string): string | null {
  const secret = process.env.REPORTS_UNSUBSCRIBE_SECRET || "";
  if (!secret) return null;
  const [enc, sig] = token.split(".");
  if (!enc || !sig) return null;
  let email: string;
  try {
    email = Buffer.from(enc.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8").trim().toLowerCase();
  } catch {
    return null;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return null;
  const expected = b64u(createHmac("sha256", secret).update(`reports-unsubscribe:${email}`).digest());
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b) ? email : null;
}

export function unsubscribeUrl(email: string): string {
  return `${SITE_URL}/reports/unsubscribe?t=${encodeURIComponent(makeUnsubscribeToken(email))}`;
}

function sbHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const key = serviceKey();
  return { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...extra };
}

export interface SignupRow {
  id: number;
  email: string;
  welcome_sent_at: string | null;
  unsubscribed_at: string | null;
}

export async function getSignup(email: string): Promise<SignupRow | null> {
  const r = await fetch(
    `${SUPABASE_URL}/rest/v1/${TABLE}?select=id,email,welcome_sent_at,unsubscribed_at&email=eq.${encodeURIComponent(email)}`,
    { headers: sbHeaders(), cache: "no-store" },
  );
  if (!r.ok) throw new Error(`Supabase read failed: ${r.status}`);
  const rows = (await r.json()) as SignupRow[];
  return rows[0] ?? null;
}

/** Atomically claim the welcome send: sets welcome_sent_at only if it is still null. Returns true if this caller won. */
export async function claimWelcome(email: string): Promise<boolean> {
  const r = await fetch(
    `${SUPABASE_URL}/rest/v1/${TABLE}?email=eq.${encodeURIComponent(email)}&welcome_sent_at=is.null&unsubscribed_at=is.null`,
    {
      method: "PATCH",
      headers: sbHeaders({ Prefer: "return=representation" }),
      body: JSON.stringify({ welcome_sent_at: new Date().toISOString() }),
    },
  );
  if (!r.ok) throw new Error(`Supabase claim failed: ${r.status}`);
  const rows = (await r.json()) as unknown[];
  return rows.length > 0;
}

/** Release the claim if the send failed, so a retry can send it */
export async function releaseWelcome(email: string): Promise<void> {
  await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}?email=eq.${encodeURIComponent(email)}`, {
    method: "PATCH",
    headers: sbHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify({ welcome_sent_at: null }),
  }).catch(() => {});
}

export async function markUnsubscribed(email: string): Promise<boolean> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}?email=eq.${encodeURIComponent(email)}`, {
    method: "PATCH",
    headers: sbHeaders({ Prefer: "return=representation" }),
    body: JSON.stringify({ unsubscribed_at: new Date().toISOString() }),
  });
  if (!r.ok) return false;
  const rows = (await r.json()) as unknown[];
  return rows.length > 0;
}

export async function sendWelcomeEmail(to: string): Promise<{ ok: boolean; status: number; id?: string }> {
  const key = process.env.RESEND_API_KEY || "";
  const from = process.env.REPORTS_FROM_EMAIL || "";
  if (!key || !from) return { ok: false, status: 0 };
  const { welcomeEmailHtml, welcomeEmailText, WELCOME_SUBJECT } = await import("./template");
  const unsub = unsubscribeUrl(to);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      from,
      to,
      subject: WELCOME_SUBJECT,
      html: welcomeEmailHtml({ unsubscribeUrl: unsub, logoUrl: `${SITE_URL}/hc-mark-charcoal.png` }),
      text: welcomeEmailText({ unsubscribeUrl: unsub }),
      headers: {
        "List-Unsubscribe": `<${unsub}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    }),
  });
  const j = (await res.json().catch(() => ({}))) as { id?: string };
  return { ok: res.ok, status: res.status, id: j.id };
}

export function configStatus() {
  return {
    supabaseServiceRole: Boolean(serviceKey()),
    resend: Boolean(process.env.RESEND_API_KEY),
    from: Boolean(process.env.REPORTS_FROM_EMAIL),
    unsubscribeSecret: Boolean(process.env.REPORTS_UNSUBSCRIBE_SECRET),
    webhookSecret: Boolean(process.env.REPORTS_WEBHOOK_SECRET),
    enabled: process.env.REPORTS_WELCOME_ENABLED === "true",
  };
}
