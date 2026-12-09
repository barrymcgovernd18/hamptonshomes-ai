import { markUnsubscribed, readUnsubscribeToken } from "@/lib/reports-email/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// One-click unsubscribe for Hamptons Coastal market reports.
// GET  (link in the email footer): verifies the signed token and unsubscribes, shows a confirmation page.
// POST (RFC 8058 List-Unsubscribe-Post from mail clients): same, returns 200.

const page = (title: string, body: string, status = 200) =>
  new Response(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head>
<body style="margin:0;background:#0E0E0E;color:#C9CBD1;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
<div style="max-width:480px;margin:0 auto;padding:72px 24px;text-align:center;">
<div style="font-family:Georgia,serif;font-size:12px;letter-spacing:4px;text-transform:uppercase;color:#C9CBD1;">Hamptons Coastal</div>
<h1 style="font-family:Georgia,serif;font-weight:400;font-size:30px;color:#E4E5E9;margin:28px 0 14px;">${title}</h1>
<p style="font-size:15px;line-height:24px;margin:0;">${body}</p>
</div></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );

async function handle(req: Request, isPost: boolean): Promise<Response> {
  const token = new URL(req.url).searchParams.get("t") || "";
  const email = readUnsubscribeToken(token);
  if (!email) {
    return isPost
      ? new Response("invalid token", { status: 400 })
      : page("This link is not valid", "Please use the unsubscribe link from your latest email.", 400);
  }
  const ok = await markUnsubscribed(email);
  if (isPost) return new Response(ok ? "unsubscribed" : "error", { status: ok ? 200 : 502 });
  return ok
    ? page("You're unsubscribed", "You won't receive Hamptons market reports anymore.")
    : page("We couldn't unsubscribe you", "Please try the link again in a moment.", 502);
}

export async function GET(req: Request) {
  return handle(req, false);
}

export async function POST(req: Request) {
  return handle(req, true);
}
