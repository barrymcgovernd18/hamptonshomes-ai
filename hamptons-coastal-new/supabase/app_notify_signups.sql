-- "Get notified" sign-ups for the Hamptons Coastal app launch (website banner and listing page CTA).
-- Applied to Supabase project tfzkenrmzoxrkdntkada on 2026-12-09.
-- Only the website server route /api/app-notify writes here, using SUPABASE_SERVICE_ROLE_KEY.
-- RLS is on with no policies, and anon/authenticated have no grants, so the public key cannot read or write it.

create table if not exists public.app_notify_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) between 3 and 254),
  phone text check (phone is null or char_length(phone) between 7 and 32),
  listing_id text check (listing_id is null or listing_id ~ '^[A-Za-z0-9_-]{1,160}$'),
  source text not null default 'listing_page_app_notify',
  placement text,
  page_path text,
  ip_hash text,
  created_at timestamptz not null default now()
);

-- One row per email per listing; a repeat sign-up is treated as success.
create unique index if not exists app_notify_signups_email_listing_key
  on public.app_notify_signups (lower(email), coalesce(listing_id, ''));
create index if not exists app_notify_signups_ip_created_idx
  on public.app_notify_signups (ip_hash, created_at desc);

alter table public.app_notify_signups enable row level security;
revoke all on public.app_notify_signups from anon, authenticated;
grant select, insert, delete on public.app_notify_signups to service_role;
