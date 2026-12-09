-- Reports welcome email + unsubscribe support for public.report_email_signups
-- Run in the Supabase SQL editor (project tfzkenrmzoxrkdntkada) after approval.

alter table public.report_email_signups
  add column if not exists welcome_sent_at timestamptz,
  add column if not exists unsubscribed_at timestamptz;

-- Existing rows: leave welcome_sent_at null so they get one welcome once the webhook is enabled,
-- or set it to now() if Barry prefers existing signups not to get a welcome.

-- Only the service role (website server) may update these columns. Anon keeps insert-only.
-- (No new anon policies are added.)

-- Database Webhook (Supabase Dashboard > Database > Webhooks), create after the website route is live:
--   table: public.report_email_signups, events: INSERT
--   type: HTTP POST  url: https://www.hamptonscoastal.com/api/reports-welcome
--   header: Authorization: Bearer <REPORTS_WEBHOOK_SECRET>
