-- ============================================================================
-- Newsletter sign-ups from the site's subscribe box (no account needed)
-- ============================================================================
-- Run once in the Supabase SQL editor, after docs/supabase_tcg_schema.sql.
-- Until it has been run, the subscribe box shows its "could not sign you up"
-- message and suggests emailing hello@seoulelanddigest.com instead.
--
-- Same pattern as site_inquiries: the table is closed to the public, and the
-- only way in is a rate-limited security-definer function. Email addresses are
-- never readable through the anon key.

create table if not exists public.newsletter_subscribers (
  email text primary key check (char_length(email) between 5 and 120 and email like '%@%.%' and email !~ '[<>\s]'),
  locale text not null default 'en' check (locale in ('en', 'ko', 'pt')),
  source text not null default 'site' check (char_length(source) <= 60),
  subscribed boolean not null default true,
  unsubscribe_token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_newsletter_unsub_token on public.newsletter_subscribers (unsubscribe_token);

alter table public.newsletter_subscribers enable row level security;
revoke all on public.newsletter_subscribers from public, anon, authenticated;

create or replace function public.subscribe_newsletter(p_email text, p_locale text default 'en', p_source text default 'site')
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_global integer;
  clean_email text := lower(btrim(coalesce(p_email, '')));
  clean_loc text := case when p_locale in ('en', 'ko', 'pt') then p_locale else 'en' end;
  clean_src text := left(regexp_replace(coalesce(p_source, 'site'), '[^a-zA-Z0-9/_-]', '', 'g'), 60);
begin
  if char_length(clean_email) < 5 or char_length(clean_email) > 120 or clean_email !~ '^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$' then
    raise exception 'Please enter a valid email address.';
  end if;

  select count(*) into recent_global from public.newsletter_subscribers where updated_at > now() - interval '1 minute';
  if recent_global >= 20 then
    raise exception 'Too many sign-ups right now. Please try again in a minute.';
  end if;

  insert into public.newsletter_subscribers (email, locale, source)
  values (clean_email, clean_loc, coalesce(nullif(clean_src, ''), 'site'))
  on conflict (email) do update
    set subscribed = true, locale = excluded.locale, updated_at = now();
  return true;
end;
$$;

revoke all on function public.subscribe_newsletter(text, text, text) from public;
grant execute on function public.subscribe_newsletter(text, text, text) to anon, authenticated;

-- One-click unsubscribe now covers both lists: game accounts with email opt-in
-- and newsletter-only sign-ups. Same token-based link as before.
create or replace function public.unsubscribe_by_token(p_token uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  affected integer;
  affected_news integer;
begin
  update public.tcg_profiles
  set email_opt_in = false, updated_at = now()
  where unsubscribe_token = p_token;
  get diagnostics affected = row_count;

  update public.newsletter_subscribers
  set subscribed = false, updated_at = now()
  where unsubscribe_token = p_token;
  get diagnostics affected_news = row_count;

  return affected + affected_news > 0;
end;
$$;

revoke all on function public.unsubscribe_by_token(uuid) from public;
grant execute on function public.unsubscribe_by_token(uuid) to anon, authenticated;

-- Admin view: active newsletter subscribers (admins only, same check as the dashboard).
create or replace function public.admin_list_newsletter()
returns table (email text, locale text, source text, created_at timestamptz, unsubscribe_token uuid)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not app_private.is_admin() then
    raise exception 'Not authorized';
  end if;
  return query
    select n.email, n.locale, n.source, n.created_at, n.unsubscribe_token
    from public.newsletter_subscribers n
    where n.subscribed
    order by n.created_at desc;
end;
$$;

revoke all on function public.admin_list_newsletter() from public;
grant execute on function public.admin_list_newsletter() to authenticated;
