# AdSense: switched off, ready to switch on

Ads are **off**. Nothing from Google loads, `/ads.txt` lists no seller, and the
privacy, about and support pages still say the site carries no ads. Everything
below is what it takes to turn them on, in order. Do not flip the flag first.

## Is it worth it?

Read this before applying. A niche fan site earns very little from display
ads: with one ad unit per article, a few thousand monthly pageviews is likely to
bring in only a few dollars a month. Against that:

- The site publicly promises "no ads, no ad trackers, no tracking cookies"
  (privacy pages, About, Support). Turning ads on breaks that promise, and the
  policies change with it (handled automatically, see below).
- AdSense needs a looser Content-Security-Policy (next section). The site has
  supporter accounts whose session tokens live in browser storage, so a weaker
  CSP is a real security cost, not a formality.
- Google requires a certified consent banner for readers in the EU, UK and
  Switzerland.

Revisit once Search Console shows sustained traffic. Reader tips and the email
list are likely to be worth more until then.

## Turning it on

1. **Apply.** Sign up at adsense.google.com with `seoulelanddigest.com`. Google
   reviews the site, which usually takes days to weeks. During review it asks
   for its code snippet on the site: do steps 2 to 4 on a branch and deploy
   them, because the flag is what puts the snippet on the page.
2. **Fill in the config** in `site/src/lib/monetization.ts`:
   - `client`: your publisher id, `ca-pub-` followed by 16 digits.
   - `articleEndSlot`: create one display ad unit in AdSense (Ads > By ad
     unit), and paste its numeric `data-ad-slot` id. You can leave it empty
     while the site is under review.
   - `enabled: true`.
   With the flag on and a valid id, the build adds the AdSense loader to every
   page, writes the real `google.com, pub-..., DIRECT, f08c47fec0942fa0` line
   to `/ads.txt`, renders the ad unit at the end of match reports and previews,
   shows the Advertising section on the three privacy pages, and switches the
   "no ads" sentences on the privacy, about, support and article-end blocks to
   their ads-on wording.
3. **Loosen the CSP in `vercel.json`.** The current policy blocks every Google
   ad domain, so ads will not load until this changes. Google only supports a
   nonce-based "strict" CSP for AdSense and says a domain allowlist will break
   as its domains change
   (https://support.google.com/adsense/answer/16283098). A static site on
   Vercel cannot issue a fresh nonce per request without middleware, so the
   practical option is a permissive `script-src` limited to the pages that
   show ads. Add a second header rule scoped to article routes (for example
   `/(rounds|previews|pt/rounds|pt/previews|ko/rounds|ko/previews)/(.*)`)
   that overrides the site-wide policy with at least:
   - `script-src 'self' 'unsafe-inline' 'unsafe-eval' https:`
   - `frame-src https:`
   - `img-src 'self' data: blob: https:`
   - `connect-src 'self' https:`
   Keep the strict policy on every other page, especially the games and the
   account pages. Note that the loader in `BaseLayout.astro` is on every page;
   it is harmless where the CSP blocks it, but you may prefer to load it only
   on article pages at that point.
4. **Set up consent.** In AdSense, go to Privacy & messaging and publish the
   "European regulations" message (Google's own certified CMP, free). Google
   requires a certified CMP for personalised ads in the EEA, UK and
   Switzerland (https://support.google.com/adsense/answer/13554116). Do not
   build a home-made banner: it does not count. The site already asks Google
   for non-personalised ads when a reader sends Global Privacy Control or has
   turned analytics off on the privacy page.
5. **Update the policy dates.** Change `UPDATED` on `privacy.astro`,
   `pt/privacy.astro` and `ko/privacy.astro` to the day ads go live, and check
   the Advertising section in `site/src/components/AdsPrivacySection.astro`
   still matches what AdSense is doing (for example if you enable Auto ads,
   which puts ads beyond the end of articles).
6. **Check after deploy:** `/ads.txt` shows the `google.com` line, the browser
   console shows no CSP errors on a match report, the consent message appears
   when browsing through an EU VPN, and the privacy pages show the Advertising
   section.

## Turning it off again

Set `enabled: false` and revert the CSP change. Everything else reverts with
the flag.

## Tip jar

The tip link lives in the same file (`TIP_JAR`). Every page reads it from
there. If you move to Ko-fi, change the `url`, `privacyUrl`, `termsUrl` and
`platform` fields, then search the pages for "Buy Me a Coffee" text in the
privacy and terms pages, which names the platform in prose.
