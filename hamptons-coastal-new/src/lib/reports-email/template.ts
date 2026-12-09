// Welcome email for "Email me reports" signups (app More tab -> Supabase report_email_signups).
// Brand dark flat style. White-label: no brokerage branding. No em dashes.

export const WELCOME_SUBJECT = "You're on the list";

const BG = "#0E0E0E";
const SURFACE = "#141414";
const CARD = "#1C1C1C";
const SILVER = "#C9CBD1";
const HIGHLIGHT = "#E4E5E9";
const MUTED = "#8E9098";
const LINE = "#2A2A2C";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface WelcomeEmailOptions {
  /** Absolute URL for the one-click unsubscribe link */
  unsubscribeUrl: string;
  /** Absolute URL of the logo image */
  logoUrl: string;
  /** Absolute URL of the app download page */
  appUrl?: string;
}

export function welcomeEmailHtml(o: WelcomeEmailOptions): string {
  const appUrl = o.appUrl || "https://www.hamptonscoastal.com/download";
  const unsub = esc(o.unsubscribeUrl);
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${WELCOME_SUBJECT}</title>
<style>
  body { margin:0; padding:0; background:${BG}; }
  a { color:${HIGHLIGHT}; }
  @media only screen and (max-width: 620px) {
    .container { width:100% !important; }
    .pad { padding-left:24px !important; padding-right:24px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${BG};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">You're on the list for Hamptons market reports. Nothing else.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${BG};">
  <tr>
    <td align="center" style="padding:32px 12px;">
      <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:${SURFACE};border:1px solid ${LINE};border-radius:20px;">
        <tr>
          <td class="pad" align="center" style="padding:44px 48px 8px 48px;">
            <img src="${esc(o.logoUrl)}" width="72" height="72" alt="Hamptons Coastal" style="display:block;width:72px;height:72px;border-radius:16px;border:0;">
            <div style="margin-top:18px;font-family:Georgia,'Times New Roman',serif;font-size:13px;letter-spacing:4px;color:${SILVER};text-transform:uppercase;">Hamptons Coastal</div>
          </td>
        </tr>
        <tr>
          <td class="pad" align="center" style="padding:28px 48px 0 48px;">
            <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:34px;line-height:42px;color:${HIGHLIGHT};">You're on the list.</h1>
          </td>
        </tr>
        <tr>
          <td class="pad" align="center" style="padding:18px 56px 0 56px;">
            <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:16px;line-height:26px;color:${SILVER};">
              Thanks for signing up for Hamptons market reports. We'll send you the notable sales, price moves and market updates that matter across the Hamptons.
            </p>
          </td>
        </tr>
        <tr>
          <td class="pad" style="padding:28px 48px 0 48px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${CARD};border:1px solid ${LINE};border-radius:14px;">
              <tr>
                <td style="padding:20px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:14px;line-height:24px;color:${SILVER};">
                  <div style="font-size:11px;letter-spacing:2.4px;text-transform:uppercase;color:${MUTED};padding-bottom:8px;">What you'll get</div>
                  Market reports on Hamptons sales and pricing<br>
                  Notable transactions and new listings worth knowing<br>
                  Nothing else. No spam, and we never share your email.
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td class="pad" align="center" style="padding:32px 48px 8px 48px;">
            <a href="${esc(appUrl)}" style="display:inline-block;background:${HIGHLIGHT};color:${SURFACE};text-decoration:none;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:15px;font-weight:600;padding:14px 30px;border-radius:999px;">Open the Hamptons Coastal app</a>
          </td>
        </tr>
        <tr>
          <td class="pad" style="padding:36px 48px 0 48px;">
            <div style="border-top:1px solid ${LINE};"></div>
          </td>
        </tr>
        <tr>
          <td class="pad" align="center" style="padding:20px 48px 40px 48px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:12px;line-height:20px;color:${MUTED};">
            You're receiving this because you asked for market reports in the Hamptons Coastal app.<br>
            <a href="${unsub}" style="color:${SILVER};text-decoration:underline;">Unsubscribe</a> in one click.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

export function welcomeEmailText(o: { unsubscribeUrl: string; appUrl?: string }): string {
  const appUrl = o.appUrl || "https://www.hamptonscoastal.com/download";
  return [
    "HAMPTONS COASTAL",
    "",
    "You're on the list.",
    "",
    "Thanks for signing up for Hamptons market reports. We'll send you the notable sales, price moves and market updates that matter across the Hamptons.",
    "",
    "What you'll get:",
    "- Market reports on Hamptons sales and pricing",
    "- Notable transactions and new listings worth knowing",
    "- Nothing else. No spam, and we never share your email.",
    "",
    `Open the app: ${appUrl}`,
    "",
    "You're receiving this because you asked for market reports in the Hamptons Coastal app.",
    `Unsubscribe in one click: ${o.unsubscribeUrl}`,
  ].join("\n");
}
