# Newsletter: setup and sending

The site has two email lists, and `scripts/send_article_update_email.py` sends
to both, one email per address, each in the reader's language (EN/PT/KO):

| List | Where people join | Stored in |
| --- | --- | --- |
| Account holders | "new-article emails" switch in a K League Clash supporter account | `tcg_profiles.email_opt_in` |
| Newsletter | the subscribe boxes on the homepages, article ends and Support pages (no account) | `newsletter_subscribers` |

Before December 2026 the script only read the first list, so sign-ups from the
subscribe boxes were stored but never emailed.

## One-time setup

1. **Create the newsletter table.** Supabase dashboard, SQL Editor, New query:
   paste all of `docs/supabase_newsletter.sql` and press Run. It is safe to
   run twice. Until this is done, every subscribe box answers "Could not sign
   you up just now".
   Check: sign in to `/admin`, open Subscribers & Emails. The "Newsletter
   Sign-Ups" section lists the table, or says it is not set up.
2. **Create a free Resend account** at resend.com (3,000 emails a month,
   at most 100 a day, no cost).
3. **Verify the domain in Resend** (Domains, Add domain,
   `seoulelanddigest.com`). Resend shows a few DNS records (SPF, DKIM and an
   optional DMARC record). Add them where the domain's DNS is managed (the
   Vercel dashboard, Domains, if the domain is on Vercel). Without this,
   mail from `hello@seoulelanddigest.com` lands in spam or is rejected.
4. **Create an API key** in Resend (sending access only) and add these to the
   repo's local `.env` (never commit it):
   ```
   SUPABASE_URL=https://<project>.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=<Supabase, Project Settings, API, service_role>
   RESEND_API_KEY=<from Resend>
   EMAIL_FROM=Seoul E-Land Digest <hello@seoulelanddigest.com>
   ```
   The service-role key can read every table. It stays on your machine.

## Sending an issue

After a report or preview is live, from the repo root:

```
venv\Scripts\python.exe scripts\send_article_update_email.py ^
  --section rounds --slug 2026-po-f_seoul_e-land_digest ^
  --kicker-en "Playoff final" --kicker-pt "Final do playoff" --kicker-ko "플레이오프 결승" ^
  --title-en "..." --summary-en "..." ^
  --title-pt "..." --summary-pt "..." ^
  --title-ko "..." --summary-ko "..." ^
  --test-to you@example.com
```

- `--test-to` sends the three language versions to you only. Check them on
  your phone.
- Then run the same command with `--dry-run` instead to see the recipient
  list, and finally with neither flag to send.
- `--preview-html out.html` writes the three versions as HTML files without
  touching Supabase or Resend.
- The image defaults to the page's share card (`/og/...png`); pass
  `--image https://...` to use another picture (PNG or JPG; Outlook does not
  show WebP).
- The slug is the lower-case page path, as in the site URL.

## Known limits

- **Free plan: 100 emails a day.** The script warns when the list is larger.
  Past that, Resend Pro is $20 a month for 50,000 emails.
- **Single opt-in.** Anyone can type someone else's address into a subscribe
  box, and there is no confirmation email. Fine at this size; add a
  confirmation step before the list grows into the hundreds.
- **One-click unsubscribe** goes through `/unsubscribe?token=...`, and the
  `List-Unsubscribe` header also offers a mailto address. Gmail's strict
  one-click (RFC 8058 POST) rule applies only to senders of 5,000+ emails a
  day.
- Sending is manual. It could be added to `scripts/publish_site_vercel.ps1`
  later, once the first few issues have gone out cleanly.
