# Enabling Live Supporter Accounts & Online PvP (Supabase)

K League Clash TCG works immediately in **Local Guest + Local Account + Pass-and-Play PvP + Deck Challenge Code** mode with zero backend setup. To activate **cross-device Supporter Accounts, Cloud Binder Sync, Global Goal Leaderboard, and Live 6-Letter Room Code PvP**, connect a free Supabase project:

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in Supabase and run `docs/supabase_tcg_schema.sql`.
3. In **Authentication → Providers**, enable **Email** (and optionally **Google**). Under **Authentication → URL Configuration**, add `https://seoulelanddigest.com/play/k-league-clash` and `http://localhost:4321/play/k-league-clash`.
4. Add two public environment variables in **Vercel Project Settings → Environment Variables** (and `site/.env` for local testing):

```env
PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
PUBLIC_SUPABASE_ANON_KEY=YOUR-PUBLIC-ANON-KEY
```

5. Redeploy (`npm run build`). The Sign-Up modal automatically switches from Local Supporter Mode to Live Cloud Sync & Online PvP Rooms, and any guest saves already in a player's browser are automatically claimed into their cloud profile on first sign-up.

## Promoting Your Admin Account (`/admin`)

The `/admin` dashboard is strictly locked down on the database side (`app_private.admin_users`). To grant yourself admin access:

1. Create your supporter account normally inside `/play/k-league-clash` (e.g., with your admin email).
2. Run this 1-line query inside Supabase **SQL Editor**:

```sql
insert into app_private.admin_users (user_id)
select id from auth.users where lower(email) = lower('YOUR-ADMIN-EMAIL@example.com')
on conflict do nothing;
```

3. Sign in at `https://seoulelanddigest.com/admin`.

## Sending Localized Article Update Emails (EN / KO / PT via Free Resend)

1. Sign up for a free [Resend](https://resend.com) account (3,000 emails/month, 100/day, $0/month) and verify `seoulelanddigest.com` in Resend DNS.
2. Add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `RESEND_API_KEY` to your local `.env` (never commit `.env`!).
3. Preview or send localized updates (each subscriber receives English, Korean, or Portuguese based on their preference + a one-click `/unsubscribe?token=...` link):

```bash
python3 scripts/send_article_update_email.py \
  --slug 2026-k-league-clash-tcg \
  --title-en "Introducing K League Clash TCG" \
  --summary-en "Rip mystery packs, collect 112 club cards, and earn packs reading articles." \
  --title-ko "K League Clash TCG 공개" \
  --summary-ko "미스터리 팩으로 112장 서울 이랜드 카드를 모아 90분 득점 대결을 펼쳐보세요." \
  --title-pt "Conheça o K League Clash TCG" \
  --summary-pt "Rasgue pacotes misteriosos com 112 cartas do Seoul E-Land e jogue 90 minutos." \
  --dry-run
```

Remove `--dry-run` to send live.
