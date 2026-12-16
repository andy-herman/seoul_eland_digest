#!/usr/bin/env python3
"""
Send a localized new-article email notification (EN / KO / PT) to opted-in Seoul E-Land Digest subscribers.

Reads secrets ONLY from local environment / .env (never commit secrets!):
  - SUPABASE_URL              (e.g. https://akqdttrcvbsqqzfcrhzb.supabase.co)
  - SUPABASE_SERVICE_ROLE_KEY (Supabase secret key, used server-side ONLY to read subscriber emails)
  - RESEND_API_KEY            (free Resend API key: 3,000 emails a month, 100 a day)
  - EMAIL_FROM                (default: "Seoul E-Land Digest <hello@seoulelanddigest.com>")

Usage:
  python3 scripts/send_article_update_email.py \
    --slug 2026-k-league-clash-tcg \
    --section articles \
    --title-en "Introducing K League Clash TCG" \
    --summary-en "Rip mystery packs, collect 112 club cards, and earn packs reading articles." \
    --title-ko "K League Clash TCG 공개" \
    --summary-ko "미스터리 팩으로 112장 서울 이랜드 카드를 모아 90분 득점 대결을 펼쳐보세요." \
    --title-pt "Conheça o K League Clash TCG" \
    --summary-pt "Rasgue pacotes misteriosos com 112 cartas do Seoul E-Land e jogue 90 minutos." \
    --dry-run

Recipients are the union of (a) supporter accounts that opted into article
emails (tcg_profiles.email_opt_in) and (b) newsletter sign-ups from the site's
subscribe boxes (newsletter_subscribers, docs/supabase_newsletter.sql), one
email per address, each in its own language.

Useful flags:
  --test-to you@example.com   send every language version to one address only
  --kicker-en "Playoff final" override the small label above the headline
  --preview-html out.html     write the HTML of each language version and exit
"""

from __future__ import annotations

import argparse
import html
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

SITE_ORIGIN = "https://seoulelanddigest.com"


def load_dotenv() -> None:
    env_path = Path(__file__).resolve().parent.parent / ".env"
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def fetch_opted_in_subscribers(sb_url: str, service_key: str) -> list[dict]:
    """Fetch opted-in supporter profiles + auth emails using server-only service key."""
    base = sb_url.rstrip("/")
    headers = {
        "apikey": service_key,
        "Authorization": f"Bearer {service_key}",
    }

    # 1. Opted-in profiles
    req_p = urllib.request.Request(
        f"{base}/rest/v1/tcg_profiles?email_opt_in=eq.true&select=id,handle,country_code,preferred_lang,unsubscribe_token",
        headers=headers,
    )
    with urllib.request.urlopen(req_p, timeout=20) as resp:
        profiles = json.loads(resp.read().decode("utf-8"))

    if not profiles:
        return []

    # 2. Paginated auth users lookup (Admin API)
    email_by_id: dict[str, str] = {}
    page = 1
    while True:
        req_u = urllib.request.Request(
            f"{base}/auth/v1/admin/users?page={page}&per_page=200",
            headers=headers,
        )
        with urllib.request.urlopen(req_u, timeout=20) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        users = payload.get("users", [])
        for u in users:
            if u.get("id") and u.get("email"):
                email_by_id[u["id"]] = u["email"]
        if len(users) < 200:
            break
        page += 1

    out = []
    for p in profiles:
        em = email_by_id.get(p["id"])
        if em:
            out.append({**p, "email": em})
    return out


def fetch_newsletter_subscribers(sb_url: str, service_key: str) -> list[dict]:
    """Newsletter-only sign-ups from the site's subscribe boxes (no account needed)."""
    base = sb_url.rstrip("/")
    headers = {"apikey": service_key, "Authorization": f"Bearer {service_key}"}
    req = urllib.request.Request(
        f"{base}/rest/v1/newsletter_subscribers?subscribed=eq.true&select=email,locale,source,unsubscribe_token",
        headers=headers,
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            rows = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        if exc.code == 404:
            print("Note: newsletter_subscribers table not found. Run docs/supabase_newsletter.sql in Supabase.", file=sys.stderr)
            return []
        raise
    return [
        {
            "email": r["email"],
            "preferred_lang": r.get("locale") or "en",
            "country_code": "-",
            "handle": None,
            "unsubscribe_token": r["unsubscribe_token"],
            "list": "newsletter",
        }
        for r in rows
    ]


def merge_recipients(accounts: list[dict], newsletter: list[dict]) -> list[dict]:
    """One email per address. An account holder keeps their account language and token."""
    seen: dict[str, dict] = {}
    for r in [*({**a, "list": "account"} for a in accounts), *newsletter]:
        key = r["email"].strip().lower()
        if key and key not in seen:
            seen[key] = r
    return list(seen.values())


KICKERS = {
    "en": {"rounds": "Match report", "previews": "Preview", "articles": "Feature", "guides": "Guide"},
    "pt": {"rounds": "Relatório da partida", "previews": "Prévia", "articles": "Reportagem", "guides": "Guia"},
    "ko": {"rounds": "경기 리뷰", "previews": "프리뷰", "articles": "기획", "guides": "가이드"},
}

COPY = {
    "en": {
        "cta": "Read the full report",
        "hello_named": "Hi {handle},",
        "hello": "",
        "support": "The Digest is free, independent and has no ads. If it helps you follow the Leopards, you can",
        "support_link": "buy me a coffee",
        "why_account": "You get this because you turned on new-article emails in your Seoul E-Land Digest account.",
        "why_newsletter": "You get this because you signed up on seoulelanddigest.com.",
        "unsub": "Unsubscribe in one click",
        "tagline": "Seoul E-Land FC, match by match",
        "edition": "seoulelanddigest.com",
    },
    "pt": {
        "cta": "Ler o relatório completo",
        "hello_named": "Olá, {handle}!",
        "hello": "",
        "support": "O Digest é gratuito, independente e sem anúncios. Se ele ajuda você a acompanhar os Leopards, você pode",
        "support_link": "me pagar um café",
        "why_account": "Você recebe este e-mail porque ativou os alertas de novos textos na sua conta do Seoul E-Land Digest.",
        "why_newsletter": "Você recebe este e-mail porque se inscreveu em seoulelanddigest.com.",
        "unsub": "Cancelar inscrição em 1 clique",
        "tagline": "Seoul E-Land FC, partida a partida",
        "edition": "seoulelanddigest.com/pt",
    },
    "ko": {
        "cta": "전문 읽기",
        "hello_named": "{handle}님, 안녕하세요.",
        "hello": "",
        "support": "다이제스트는 무료이고 광고가 없는 독립 팬 매체다. 레오파드를 응원하는 데 도움이 된다면",
        "support_link": "커피 한 잔으로 응원해 달라",
        "why_account": "서울 이랜드 다이제스트 계정에서 새 글 알림을 켜 두어 이 메일을 받았다.",
        "why_newsletter": "seoulelanddigest.com에서 구독을 신청해 이 메일을 받았다.",
        "unsub": "클릭 한 번으로 수신 거부",
        "tagline": "서울 이랜드 FC를 경기마다",
        "edition": "seoulelanddigest.com/ko",
    },
}

TIP_URL = "https://buymeacoffee.com/seoulelands"  # keep in step with site/src/lib/monetization.ts


def build_email(sub: dict, args: argparse.Namespace) -> tuple[str, str, str]:
    lang = sub.get("preferred_lang") if sub.get("preferred_lang") in ("en", "ko", "pt") else "en"
    section = args.section.strip("/")
    slug = args.slug.strip("/")
    prefix = "" if lang == "en" else f"/{lang}"
    article_url = f"{SITE_ORIGIN}{prefix}/{section}/{slug}"
    image_url = args.image or f"{SITE_ORIGIN}/og{prefix}/{section}/{slug}.png"
    unsub_url = f"{SITE_ORIGIN}/unsubscribe?token={sub['unsubscribe_token']}"
    c = COPY[lang]

    title = getattr(args, f"title_{lang}") or args.title_en
    summary = getattr(args, f"summary_{lang}") or args.summary_en
    kicker = getattr(args, f"kicker_{lang}") or KICKERS[lang].get(section, "")
    subject = f"{title} | {'서울 이랜드 다이제스트' if lang == 'ko' else 'Seoul E-Land Digest'}"
    handle = sub.get("handle")
    greeting = c["hello_named"].format(handle=html.escape(handle)) if handle else c["hello"]
    why = c["why_account"] if sub.get("list") == "account" else c["why_newsletter"]

    serif = "Georgia,'Times New Roman',serif" if lang != "ko" else "'AppleMyungjo','Nanum Myeongjo','Batang',Georgia,serif"
    sans = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif" if lang != "ko" else "-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif"
    caps = "letter-spacing:0.16em;text-transform:uppercase;" if lang != "ko" else ""
    italic = "font-style:italic;" if lang != "ko" else ""
    keep = "word-break:keep-all;" if lang == "ko" else ""
    masthead = "서울 이랜드 다이제스트" if lang == "ko" else "Seoul E-Land Digest"
    greet_html = f'<p style="margin:0 0 14px;font:16px/1.6 {sans};color:#15182a;">{greeting}</p>' if greeting else ""

    html_body = f"""<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(title)}</title></head>
<body style="margin:0;padding:0;background:#e9e2d4;{keep}">
<div style="display:none;max-height:0;overflow:hidden;">{html.escape(summary)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e9e2d4;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fbf7ef;border:1px solid #d9ccb6;">
  <tr><td style="background:#0b1752;padding:18px 28px;border-bottom:3px solid #b38259;">
    <p style="margin:0;font:800 11px/1 {sans};{caps}color:#ffe38a;">{c["tagline"]}</p>
    <p style="margin:8px 0 0;font:700 26px/1.1 {serif};color:#ffffff;">{masthead}</p>
  </td></tr>
  <tr><td style="padding:26px 28px 0;">
    <p style="margin:0;padding-bottom:10px;border-bottom:1px solid #15182a;font:800 11px/1 {sans};{caps}color:#8a5a33;">{html.escape(kicker)}</p>
    <h1 style="{keep}margin:16px 0 0;font:700 30px/1.15 {serif};color:#15182a;">{html.escape(title)}</h1>
  </td></tr>
  <tr><td style="padding:18px 28px 0;">
    <a href="{article_url}"><img src="{image_url}" width="544" alt="" style="display:block;width:100%;max-width:544px;height:auto;border:0;"></a>
  </td></tr>
  <tr><td style="padding:20px 28px 0;">
    {greet_html}
    <p style="{keep}margin:0;font:17px/1.65 {serif};color:#15182a;">{html.escape(summary)}</p>
    <p style="margin:22px 0 0;"><a href="{article_url}" style="display:inline-block;background:#0b1752;color:#ffe38a;font:800 14px/1 {sans};text-decoration:none;padding:14px 22px;">{c["cta"]} &rarr;</a></p>
  </td></tr>
  <tr><td style="padding:26px 28px 0;">
    <p style="{keep}margin:0;padding-top:16px;border-top:1px solid #d9ccb6;font:15px/1.6 {serif};{italic}color:#3c4260;">{c["support"]} <a href="{TIP_URL}" style="color:#8a5a33;font-weight:700;">{c["support_link"]}</a>.</p>
  </td></tr>
  <tr><td style="padding:22px 28px 26px;">
    <p style="{keep}margin:0;font:12px/1.6 {sans};color:#5c6480;">{why}<br><a href="{unsub_url}" style="color:#0b1752;">{c["unsub"]}</a> &middot; <a href="{SITE_ORIGIN}{prefix or '/'}" style="color:#0b1752;">{c["edition"]}</a></p>
  </td></tr>
</table>
</td></tr></table>
</body></html>"""

    text_body = "\n".join(
        x for x in [greeting, kicker.upper() if lang != "ko" else kicker, title, "", summary, "", f"{c['cta']}: {article_url}", "", f"{c['support']} {c['support_link']}: {TIP_URL}", "", why, f"{c['unsub']}: {unsub_url}"] if x is not None
    ) + "\n"
    return subject, html_body, text_body


def send_resend(api_key: str, sender: str, to_email: str, subject: str, html_body: str, text_body: str, unsub_url: str) -> None:
    req = urllib.request.Request(
        "https://api.resend.com/emails",
        data=json.dumps({
            "from": sender,
            "to": [to_email],
            "subject": subject,
            "html": html_body,
            "text": text_body,
            "headers": {"List-Unsubscribe": f"<{unsub_url}>, <mailto:hello@seoulelanddigest.com?subject=unsubscribe>"},
        }).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        if resp.status not in (200, 201):
            raise RuntimeError(f"Resend returned HTTP {resp.status}")


def main() -> int:
    load_dotenv()
    ap = argparse.ArgumentParser(description="Send localized EN/KO/PT new-article update emails via Resend.")
    ap.add_argument("--slug", required=True, help="Article or digest slug (e.g. 2026-k-league-clash-tcg)")
    ap.add_argument("--section", default="articles", choices=["articles", "rounds", "previews", "guides"])
    ap.add_argument("--title-en", required=True)
    ap.add_argument("--summary-en", default="A new Seoul E-Land Digest piece is live.")
    ap.add_argument("--title-ko", default="")
    ap.add_argument("--summary-ko", default="")
    ap.add_argument("--title-pt", default="")
    ap.add_argument("--summary-pt", default="")
    ap.add_argument("--kicker-en", default="")
    ap.add_argument("--kicker-ko", default="")
    ap.add_argument("--kicker-pt", default="")
    ap.add_argument("--image", default="", help="Absolute image URL; defaults to the page's generated share card (/og/...png).")
    ap.add_argument("--lang", default="all", choices=["all", "en", "ko", "pt"])
    ap.add_argument("--test-to", default="", help="Send one email per language to this address only, ignoring the lists.")
    ap.add_argument("--preview-html", default="", help="Write each language's HTML to <name>-<lang>.html and exit (no Supabase needed).")
    ap.add_argument("--dry-run", action="store_true", help="Preview recipients and localized links without sending.")
    args = ap.parse_args()

    sb_url = os.environ.get("SUPABASE_URL") or os.environ.get("PUBLIC_SUPABASE_URL")
    service_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    resend_key = os.environ.get("RESEND_API_KEY")
    sender = os.environ.get("EMAIL_FROM", "Seoul E-Land Digest <hello@seoulelanddigest.com>")

    if args.preview_html:
        stem = args.preview_html.removesuffix(".html")
        for lang in ("en", "pt", "ko"):
            for kind in ("newsletter",):
                _, html_body, _ = build_email({"preferred_lang": lang, "unsubscribe_token": "PREVIEW", "list": kind}, args)
                Path(f"{stem}-{lang}.html").write_text(html_body, encoding="utf-8")
                print(f"Wrote {stem}-{lang}.html")
        return 0

    if args.test_to:
        if not resend_key:
            print("Error: set RESEND_API_KEY in .env first.", file=sys.stderr)
            return 1
        langs = ("en", "pt", "ko") if args.lang == "all" else (args.lang,)
        for lang in langs:
            subj, html_body, text_body = build_email({"preferred_lang": lang, "unsubscribe_token": "TEST", "list": "newsletter"}, args)
            send_resend(resend_key, sender, args.test_to, f"[TEST {lang.upper()}] {subj}", html_body, text_body, f"{SITE_ORIGIN}/unsubscribe")
            print(f"  [TEST SENT] {args.test_to} ({lang})")
        return 0

    if not sb_url or not service_key:
        print("Error: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env first.", file=sys.stderr)
        return 1

    subs = merge_recipients(fetch_opted_in_subscribers(sb_url, service_key), fetch_newsletter_subscribers(sb_url, service_key))
    if args.lang != "all":
        subs = [s for s in subs if s.get("preferred_lang") == args.lang]

    counts = {"en": 0, "ko": 0, "pt": 0}
    for s in subs:
        counts[s.get("preferred_lang", "en")] = counts.get(s.get("preferred_lang", "en"), 0) + 1
    from_lists = {k: sum(1 for s in subs if s.get("list") == k) for k in ("account", "newsletter")}
    print(f"Found {len(subs)} recipients (EN={counts['en']}, KO={counts['ko']}, PT={counts['pt']}; accounts={from_lists['account']}, newsletter={from_lists['newsletter']}).")

    if args.dry_run:
        for s in subs:
            subj, _, _ = build_email(s, args)
            print(f"  [DRY-RUN] {s['email']} ({s.get('list')}/{s['preferred_lang']}) -> {subj}")
        return 0

    if not resend_key:
        print("Error: set RESEND_API_KEY in .env to send live emails (free at resend.com).", file=sys.stderr)
        return 1

    if len(subs) > 100:
        print(f"Warning: {len(subs)} recipients but Resend's free plan sends at most 100 emails a day; the rest will fail. Upgrade, or send in batches with --lang.", file=sys.stderr)

    sent = 0
    for s in subs:
        subj, html_body, text_body = build_email(s, args)
        unsub_url = f"{SITE_ORIGIN}/unsubscribe?token={s['unsubscribe_token']}"
        try:
            send_resend(resend_key, sender, s["email"], subj, html_body, text_body, unsub_url)
            sent += 1
            print(f"  [SENT] {s['email']} ({s['preferred_lang']})")
            time.sleep(0.6)  # stay under Resend's per-second rate limit
        except Exception as exc:
            print(f"  [FAIL] {s['email']}: {exc}", file=sys.stderr)

    print(f"Done: {sent}/{len(subs)} emails delivered.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
