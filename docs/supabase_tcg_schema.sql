-- Seoul E-Land Digest — Hardened K League Clash TCG Accounts, Cloud Collections, Leaderboard, PvP & Comments Schema
-- Run once inside Supabase SQL Editor (idempotent / safe to re-run).
-- Security model:
--   1. Strict Row-Level Security (RLS) on every table — private `save_json` & emails are NEVER publicly readable.
--   2. Public leaderboard exposed ONLY through a narrow `tcg_leaderboard` view (no UUIDs, no save payloads, no emails).
--   3. Input validation CHECK constraints + payload byte limits prevent HTML injection & storage flooding.
--   4. Database-level rate-limit triggers block comment spam and PvP room flooding.
--   5. Moderation `hidden` column on `site_comments` + user self-delete + `delete_my_account()` RPC for PIPA/GDPR/LGPD compliance.

-- ============================================================================
-- 1. Supporter Profiles & Cloud Card Collections (PRIVATE to owner!)
-- ============================================================================
create table if not exists public.tcg_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text not null unique
    check (char_length(btrim(handle)) between 2 and 24)
    check (handle !~ '[<>]'),
  total_goals integer not null default 0 check (total_goals between 0 and 100000),
  best_match_goals integer not null default 0 check (best_match_goals between 0 and 50),
  wins integer not null default 0 check (wins between 0 and 50000),
  losses integer not null default 0 check (losses between 0 and 50000),
  draws integer not null default 0 check (draws between 0 and 50000),
  packs_opened integer not null default 0 check (packs_opened between 0 and 50000),
  cards_owned integer not null default 12 check (cards_owned between 0 and 500),
  save_json jsonb not null default '{}'::jsonb check (pg_column_size(save_json) <= 65536),
  age_confirmed_14 boolean not null default true check (age_confirmed_14 = true),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tcg_profiles_goals on public.tcg_profiles (total_goals desc, wins desc);

alter table public.tcg_profiles enable row level security;

drop policy if exists "Public leaderboard profiles are readable" on public.tcg_profiles;
drop policy if exists "Users read their own profile" on public.tcg_profiles;
drop policy if exists "Users manage their own profile" on public.tcg_profiles;
drop policy if exists "Users update their own profile" on public.tcg_profiles;
drop policy if exists "Users delete their own profile" on public.tcg_profiles;

-- Owner-only access to full profile + save_json (never expose private save data or user IDs publicly)
create policy "Users read their own profile"
  on public.tcg_profiles for select
  using (auth.uid() = id);

create policy "Users manage their own profile"
  on public.tcg_profiles for insert
  with check (auth.uid() = id);

create policy "Users update their own profile"
  on public.tcg_profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users delete their own profile"
  on public.tcg_profiles for delete
  using (auth.uid() = id);

-- Private internal schema (never exposed via PostgREST API!) for triggers
create schema if not exists app_private;
revoke all on schema app_private from public, anon, authenticated;

-- Safe Public Leaderboard Table (synced automatically from tcg_profiles; ZERO UUIDs, ZERO emails, ZERO save_json)
drop view if exists public.tcg_leaderboard;
create table if not exists public.tcg_leaderboard (
  handle text primary key,
  total_goals integer not null default 0,
  best_match_goals integer not null default 0,
  wins integer not null default 0,
  cards_owned integer not null default 12,
  updated_at timestamptz not null default now()
);

create index if not exists idx_tcg_leaderboard_rank on public.tcg_leaderboard (total_goals desc, wins desc, updated_at desc);

alter table public.tcg_leaderboard enable row level security;

drop policy if exists "Public leaderboard is read-only" on public.tcg_leaderboard;
create policy "Public leaderboard is read-only"
  on public.tcg_leaderboard for select
  using (true);

create or replace function app_private.sync_tcg_leaderboard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'DELETE') then
    delete from public.tcg_leaderboard where handle = old.handle;
    return old;
  end if;
  if (tg_op = 'UPDATE' and old.handle <> new.handle) then
    delete from public.tcg_leaderboard where handle = old.handle;
  end if;
  insert into public.tcg_leaderboard (handle, total_goals, best_match_goals, wins, cards_owned, updated_at)
  values (new.handle, new.total_goals, new.best_match_goals, new.wins, new.cards_owned, new.updated_at)
  on conflict (handle) do update set
    total_goals = excluded.total_goals,
    best_match_goals = excluded.best_match_goals,
    wins = excluded.wins,
    cards_owned = excluded.cards_owned,
    updated_at = excluded.updated_at;
  return new;
end;
$$;

drop trigger if exists trg_sync_tcg_leaderboard on public.tcg_profiles;
create trigger trg_sync_tcg_leaderboard
  after insert or update or delete on public.tcg_profiles
  for each row execute function app_private.sync_tcg_leaderboard();

-- ============================================================================
-- 2. Live Player-vs-Player Battle Rooms
-- ============================================================================
create table if not exists public.tcg_battles (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique check (room_code ~ '^[A-Z0-9]{6}$'),
  host_id uuid not null references auth.users(id) on delete cascade,
  guest_id uuid references auth.users(id) on delete set null,
  host_handle text not null check (char_length(host_handle) between 2 and 24 and host_handle !~ '[<>]'),
  guest_handle text check (guest_handle is null or (char_length(guest_handle) between 2 and 24 and guest_handle !~ '[<>]')),
  host_deck_code text not null check (char_length(host_deck_code) between 8 and 600),
  guest_deck_code text check (guest_deck_code is null or char_length(guest_deck_code) between 8 and 600),
  host_goals integer not null default 0 check (host_goals between 0 and 50),
  guest_goals integer not null default 0 check (guest_goals between 0 and 50),
  status text not null default 'waiting' check (status in ('waiting', 'active', 'finished')),
  state_json jsonb check (state_json is null or pg_column_size(state_json) <= 131072),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tcg_battles_code on public.tcg_battles (room_code);
create index if not exists idx_tcg_battles_host_created on public.tcg_battles (host_id, created_at desc);

alter table public.tcg_battles enable row level security;

drop policy if exists "Anyone can read room state by code" on public.tcg_battles;
drop policy if exists "Authenticated fans can create PvP rooms" on public.tcg_battles;
drop policy if exists "Host, guest, or joining player can update room" on public.tcg_battles;
drop policy if exists "Participants or open rooms are readable" on public.tcg_battles;
drop policy if exists "Host can delete own waiting room" on public.tcg_battles;

-- Authenticated participants can read their own room or a waiting room ready to join
create policy "Participants or open rooms are readable"
  on public.tcg_battles for select
  to authenticated
  using (
    auth.uid() = host_id
    or auth.uid() = guest_id
    or status = 'waiting'
  );

create policy "Authenticated fans can create PvP rooms"
  on public.tcg_battles for insert
  to authenticated
  with check (auth.uid() = host_id and guest_id is null and status = 'waiting');

create policy "Host, guest, or joining player can update room"
  on public.tcg_battles for update
  to authenticated
  using (
    auth.uid() = host_id
    or auth.uid() = guest_id
    or (status = 'waiting' and guest_id is null and auth.uid() <> host_id)
  )
  with check (
    auth.uid() = host_id
    or auth.uid() = guest_id
  );

create policy "Host can delete own waiting room"
  on public.tcg_battles for delete
  to authenticated
  using (auth.uid() = host_id);

-- Rate limit PvP room creation (private schema trigger, max 1 room every 15 seconds per user)
drop trigger if exists trg_battle_rate_limit on public.tcg_battles;
drop function if exists public.enforce_battle_rate_limit();

create or replace function app_private.enforce_battle_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.tcg_battles
    where host_id = new.host_id
      and created_at > now() - interval '15 seconds'
  ) then
    raise exception 'Please wait 15 seconds before creating another PvP room.';
  end if;
  return new;
end;
$$;

create trigger trg_battle_rate_limit
  before insert on public.tcg_battles
  for each row execute function app_private.enforce_battle_rate_limit();

-- ============================================================================
-- 3. Site-Wide Supporter Comments (Authenticated, Moderated & Rate-Limited)
-- ============================================================================
create table if not exists public.site_comments (
  id uuid primary key default gen_random_uuid(),
  page_slug text not null check (page_slug ~ '^/[a-zA-Z0-9/_-]{1,180}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  author_handle text not null check (char_length(btrim(author_handle)) between 2 and 24 and author_handle !~ '[<>]'),
  body text not null check (char_length(btrim(body)) between 3 and 500 and body !~ '<[^>]+>'),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_site_comments_page on public.site_comments (page_slug, created_at desc) where hidden = false;
create index if not exists idx_site_comments_user_created on public.site_comments (user_id, created_at desc);

alter table public.site_comments enable row level security;

drop policy if exists "Comments are publicly readable" on public.site_comments;
drop policy if exists "Signed-in supporters can post comments" on public.site_comments;
drop policy if exists "Users can delete their own comments" on public.site_comments;

-- Public reads ONLY non-hidden comments (toggle hidden=true in Supabase Table Editor to moderate any comment)
create policy "Comments are publicly readable"
  on public.site_comments for select
  using (hidden = false);

-- Only verified signed-in (14+) supporters can post public comments (blocks anonymous spam bots!)
create policy "Signed-in supporters can post comments"
  on public.site_comments for insert
  to authenticated
  with check (auth.uid() = user_id and hidden = false);

-- Supporters can delete their own comments anytime
create policy "Users can delete their own comments"
  on public.site_comments for delete
  to authenticated
  using (auth.uid() = user_id);

-- Anti-spam rate limit trigger (private schema, max 1 comment per 15s & 10 per hour per supporter)
drop trigger if exists trg_comment_rate_limit on public.site_comments;
drop function if exists public.enforce_comment_rate_limit();

create or replace function app_private.enforce_comment_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_count integer;
begin
  if exists (
    select 1 from public.site_comments
    where user_id = new.user_id
      and created_at > now() - interval '15 seconds'
  ) then
    raise exception 'Please wait 15 seconds before posting another comment.';
  end if;

  select count(*) into recent_count
  from public.site_comments
  where user_id = new.user_id
    and created_at > now() - interval '1 hour';

  if recent_count >= 10 then
    raise exception 'Comment limit reached (10 per hour). Please try again later.';
  end if;

  return new;
end;
$$;

create trigger trg_comment_rate_limit
  before insert on public.site_comments
  for each row execute function app_private.enforce_comment_rate_limit();

-- ============================================================================
-- 4. One-Click Self-Service Account & Data Deletion (PIPA / GDPR / LGPD / CCPA)
-- ============================================================================
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  delete from public.site_comments where user_id = uid;
  delete from public.tcg_battles where host_id = uid or guest_id = uid;
  delete from public.tcg_profiles where id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;

-- ============================================================================
-- 5. Least-Privilege Table Grants (explicit RBAC on top of RLS!)
-- ============================================================================
revoke all on public.tcg_profiles, public.tcg_battles, public.tcg_leaderboard, public.site_comments from public, anon, authenticated;

-- Public read-only access ONLY to the narrow leaderboard & non-hidden comments
grant select on public.tcg_leaderboard to anon, authenticated;
grant select on public.site_comments to anon, authenticated;

-- Authenticated (signed-in 14+) supporter access gated by strict Row-Level Security
grant select, insert, update, delete on public.tcg_profiles to authenticated;
grant select, insert, update, delete on public.tcg_battles to authenticated;
grant insert, delete on public.site_comments to authenticated;

-- ============================================================================
-- 6. Subscriber Country, Preferred Language (EN/KO/PT) & Email Opt-In
-- ============================================================================
alter table public.tcg_profiles
  add column if not exists country_code text not null default 'US',
  add column if not exists preferred_lang text not null default 'en',
  add column if not exists email_opt_in boolean not null default false,
  add column if not exists unsubscribe_token uuid not null default gen_random_uuid();

alter table public.tcg_profiles drop constraint if exists chk_tcg_profiles_country;
alter table public.tcg_profiles add constraint chk_tcg_profiles_country check (country_code ~ '^[A-Z]{2}$');

alter table public.tcg_profiles drop constraint if exists chk_tcg_profiles_lang;
alter table public.tcg_profiles add constraint chk_tcg_profiles_lang check (preferred_lang in ('en', 'ko', 'pt'));

create unique index if not exists idx_tcg_profiles_unsub_token on public.tcg_profiles (unsubscribe_token);

-- One-click unsubscribe via unique token (CAN-SPAM / GDPR / LGPD / PIPA compliant)
create or replace function public.unsubscribe_by_token(p_token uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  affected integer;
begin
  update public.tcg_profiles
  set email_opt_in = false, updated_at = now()
  where unsubscribe_token = p_token;
  get diagnostics affected = row_count;
  return affected > 0;
end;
$$;

revoke all on function public.unsubscribe_by_token(uuid) from public;
grant execute on function public.unsubscribe_by_token(uuid) to anon, authenticated;

-- ============================================================================
-- 7. Cookieless First-Party Page-View Counter (Zero IP / Zero Cookies / Zero PII)
-- ============================================================================
create table if not exists public.site_visits (
  day date not null default current_date,
  page_slug text not null check (page_slug ~ '^/[a-zA-Z0-9/_-]{0,180}$'),
  locale text not null default 'en' check (locale in ('en', 'ko', 'pt')),
  views integer not null default 1 check (views >= 1),
  primary key (day, page_slug, locale)
);

alter table public.site_visits enable row level security;
revoke all on public.site_visits from public, anon, authenticated;

create or replace function public.record_page_visit(p_slug text, p_locale text default 'en')
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  clean_slug text := left(coalesce(nullif(btrim(p_slug), ''), '/'), 180);
  clean_loc text := case when p_locale in ('en', 'ko', 'pt') then p_locale else 'en' end;
begin
  if clean_slug !~ '^/[a-zA-Z0-9/_-]{0,180}$' then
    return;
  end if;
  insert into public.site_visits (day, page_slug, locale, views)
  values (current_date, clean_slug, clean_loc, 1)
  on conflict (day, page_slug, locale)
  do update set views = public.site_visits.views + 1;
end;
$$;

revoke all on function public.record_page_visit(text, text) from public;
grant execute on function public.record_page_visit(text, text) to anon, authenticated;

-- ============================================================================
-- 8. Reader Contact / Supporter Inquiries Inbox (Write-Only Public, Admin-Only Read)
-- ============================================================================
create table if not exists public.site_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 60 and name !~ '[<>]'),
  email text not null check (char_length(btrim(email)) between 5 and 120 and email like '%@%.%' and email !~ '[<>]'),
  category text not null default 'general' check (category in ('general', 'correction', 'rights', 'bug', 'privacy', 'partnership')),
  locale text not null default 'en' check (locale in ('en', 'ko', 'pt')),
  message text not null check (char_length(btrim(message)) between 5 and 2000 and message !~ '<[^>]+>'),
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

create index if not exists idx_site_inquiries_created on public.site_inquiries (created_at desc);

alter table public.site_inquiries enable row level security;
revoke all on public.site_inquiries from public, anon, authenticated;

-- Rate-limited inquiry submission RPC (zero direct table SELECT/INSERT exposure!)
create or replace function public.submit_site_inquiry(
  p_name text,
  p_email text,
  p_category text,
  p_locale text,
  p_message text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_global integer;
  recent_email integer;
  new_id uuid;
  clean_email text := lower(btrim(p_email));
  clean_cat text := case when p_category in ('general', 'correction', 'rights', 'bug', 'privacy', 'partnership') then p_category else 'general' end;
  clean_loc text := case when p_locale in ('en', 'ko', 'pt') then p_locale else 'en' end;
begin
  select count(*) into recent_global from public.site_inquiries where created_at > now() - interval '1 minute';
  if recent_global >= 5 then
    raise exception 'Too many inquiries submitted right now. Please try again in a minute.';
  end if;

  select count(*) into recent_email from public.site_inquiries where lower(email) = clean_email and created_at > now() - interval '1 hour';
  if recent_email >= 3 then
    raise exception 'Inquiry limit reached for this email. Please wait before sending another message.';
  end if;

  insert into public.site_inquiries (name, email, category, locale, message)
  values (btrim(p_name), clean_email, clean_cat, clean_loc, btrim(p_message))
  returning id into new_id;
  return new_id;
end;
$$;

revoke all on function public.submit_site_inquiry(text, text, text, text, text) from public;
grant execute on function public.submit_site_inquiry(text, text, text, text, text) to anon, authenticated;

-- ============================================================================
-- 9. Strict Server-Side Admin RBAC (Zero Client Trust — Verified Only via app_private.admin_users)
-- ============================================================================
create table if not exists app_private.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function app_private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = app_private
as $$
  select exists (select 1 from app_private.admin_users where user_id = auth.uid());
$$;

create or replace function public.admin_get_dashboard()
returns jsonb
language plpgsql
security definer
set search_path = public, auth, app_private
as $$
declare
  result jsonb;
begin
  if not app_private.is_admin() then
    raise exception 'Forbidden: admin access required' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'summary', jsonb_build_object(
      'totalSupporters', (select count(*) from public.tcg_profiles),
      'emailSubscribers', (select count(*) from public.tcg_profiles where email_opt_in = true),
      'subscribersByLang', coalesce((
        select jsonb_object_agg(preferred_lang, cnt)
        from (select preferred_lang, count(*) as cnt from public.tcg_profiles where email_opt_in = true group by preferred_lang) s
      ), '{}'::jsonb),
      'supportersByCountry', coalesce((
        select jsonb_object_agg(country_code, cnt)
        from (select country_code, count(*) as cnt from public.tcg_profiles group by country_code order by cnt desc limit 20) c
      ), '{}'::jsonb),
      'viewsToday', coalesce((select sum(views) from public.site_visits where day = current_date), 0),
      'views7d', coalesce((select sum(views) from public.site_visits where day >= current_date - 6), 0),
      'views30d', coalesce((select sum(views) from public.site_visits where day >= current_date - 29), 0),
      'openInquiries', (select count(*) from public.site_inquiries where status = 'open'),
      'totalComments', (select count(*) from public.site_comments),
      'hiddenComments', (select count(*) from public.site_comments where hidden = true),
      'totalGoals', coalesce((select sum(total_goals) from public.tcg_profiles), 0),
      'totalPacks', coalesce((select sum(packs_opened) from public.tcg_profiles), 0)
    ),
    'topPages', coalesce((
      select jsonb_agg(row_to_json(t)) from (
        select page_slug, locale, sum(views)::integer as views
        from public.site_visits
        where day >= current_date - 29
        group by page_slug, locale
        order by views desc
        limit 25
      ) t
    ), '[]'::jsonb),
    'dailyViews', coalesce((
      select jsonb_agg(row_to_json(d)) from (
        select day::text as day, sum(views)::integer as views
        from public.site_visits
        where day >= current_date - 13
        group by day
        order by day desc
      ) d
    ), '[]'::jsonb),
    'inquiries', coalesce((
      select jsonb_agg(row_to_json(i)) from (
        select id, name, email, category, locale, message, status, created_at
        from public.site_inquiries
        order by created_at desc
        limit 50
      ) i
    ), '[]'::jsonb),
    'comments', coalesce((
      select jsonb_agg(row_to_json(c)) from (
        select id, page_slug, author_handle, body, hidden, created_at
        from public.site_comments
        order by created_at desc
        limit 50
      ) c
    ), '[]'::jsonb),
    'supporters', coalesce((
      select jsonb_agg(row_to_json(u)) from (
        select
          p.id,
          p.handle,
          au.email,
          p.country_code,
          p.preferred_lang,
          p.email_opt_in,
          p.unsubscribe_token,
          p.total_goals,
          p.wins,
          p.cards_owned,
          p.packs_opened,
          p.created_at
        from public.tcg_profiles p
        join auth.users au on au.id = p.id
        order by p.created_at desc
        limit 200
      ) u
    ), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

revoke all on function public.admin_get_dashboard() from public;
grant execute on function public.admin_get_dashboard() to authenticated;

create or replace function public.admin_set_comment_hidden(p_id uuid, p_hidden boolean)
returns void
language plpgsql
security definer
set search_path = public, app_private
as $$
begin
  if not app_private.is_admin() then
    raise exception 'Forbidden: admin access required' using errcode = '42501';
  end if;
  update public.site_comments set hidden = p_hidden where id = p_id;
end;
$$;

revoke all on function public.admin_set_comment_hidden(uuid, boolean) from public;
grant execute on function public.admin_set_comment_hidden(uuid, boolean) to authenticated;

create or replace function public.admin_delete_comment(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public, app_private
as $$
begin
  if not app_private.is_admin() then
    raise exception 'Forbidden: admin access required' using errcode = '42501';
  end if;
  delete from public.site_comments where id = p_id;
end;
$$;

revoke all on function public.admin_delete_comment(uuid) from public;
grant execute on function public.admin_delete_comment(uuid) to authenticated;

create or replace function public.admin_set_inquiry_status(p_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public, app_private
as $$
begin
  if not app_private.is_admin() then
    raise exception 'Forbidden: admin access required' using errcode = '42501';
  end if;
  if p_status not in ('open', 'resolved') then
    raise exception 'Invalid status';
  end if;
  update public.site_inquiries set status = p_status where id = p_id;
end;
$$;

revoke all on function public.admin_set_inquiry_status(uuid, text) from public;
grant execute on function public.admin_set_inquiry_status(uuid, text) to authenticated;

create or replace function public.admin_delete_inquiry(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public, app_private
as $$
begin
  if not app_private.is_admin() then
    raise exception 'Forbidden: admin access required' using errcode = '42501';
  end if;
  delete from public.site_inquiries where id = p_id;
end;
$$;

revoke all on function public.admin_delete_inquiry(uuid) from public;
grant execute on function public.admin_delete_inquiry(uuid) to authenticated;
