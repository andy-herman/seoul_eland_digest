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

5. Redeploy (`npm run build`). The Sign-Up modal automatically switches from Local Supporter Mode to Live Cloud Sync & Online PvP Rooms—and any guest saves already in a player's browser are automatically claimed into their cloud profile on first sign-up.
