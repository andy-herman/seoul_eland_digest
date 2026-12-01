#!/usr/bin/env python3
"""
Send a localized new-article email notification (EN / KO / PT) to opted-in Seoul E-Land Digest subscribers.

Reads secrets ONLY from local environment / .env (never commit secrets!):
  - SUPABASE_URL              (e.g. https://akqdttrcvbsqqzfcrhzb.supabase.co)
  - SUPABASE_SERVICE_ROLE_KEY (Supabase secret key, used server-side ONLY to read subscriber emails)
  - RESEND_API_KEY            (Free Resend API key — 3,000 emails/mo, 100/day)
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
"""

from __future__ import annotations

import argparse
import html
import json
import os
import sys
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


def build_email(sub: dict, args: argparse.Namespace) -> tuple[str, str, str]:
    lang = sub.get("preferred_lang") if sub.get("preferred_lang") in ("en", "ko", "pt") else "en"
    section = args.section.strip("/")
    slug = args.slug.strip("/")
    prefix = "" if lang == "en" else f"/{lang}"
    article_url = f"{SITE_ORIGIN}{prefix}/{section}/{slug}"
    unsub_url = f"{SITE_ORIGIN}/unsubscribe?token={sub['unsubscribe_token']}"
    handle = html.escape(sub.get("handle") or "Supporter")

    if lang == "ko":
        title = args.title_ko or args.title_en
        summary = args.summary_ko or args.summary_en
        subject = f"[서울 이랜드 Digest] {title}"
        cta = "새 글 읽고 코인 받기 →"
        greeting = f"안녕하세요 {handle}님,"
        footer = "서울 이랜드 Digest 새 글 알림을 구독 중이십니다."
        unsub_label = "원클릭 수신 거부"
    elif lang == "pt":
        title = args.title_pt or args.title_en
        summary = args.summary_pt or args.summary_en
        subject = f"[Seoul E-Land Digest] {title}"
        cta = "Ler agora e ganhar moedas →"
        greeting = f"Olá, {handle}!"
        footer = "Você está recebendo este e-mail porque ativou alertas de novos artigos no Seoul E-Land Digest."
        unsub_label = "Cancelar inscrição em 1 clique"
    else:
        title = args.title_en
        summary = args.summary_en
        subject = f"[Seoul E-Land Digest] {title}"
        cta = "Read now & earn Mystery Pack coins →"
        greeting = f"Hi {handle},"
        footer = "You are receiving this email because you opted into new article updates on Seoul E-Land Digest."
        unsub_label = "Unsubscribe in one click"

    html_body = f"""
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:580px;margin:0 auto;background:#0b1752;color:#ffffff;border-radius:16px;overflow:hidden;border:2px solid #b38259;">
      <div style="padding:24px 28px;background:linear-gradient(135deg,#0b1752,#090c20);">
        <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#ffe38a;">Seoul E-Land Digest</p>
        <h1 style="margin:10px 0 0;font-size:24px;line-height:1.2;color:#ffffff;">{html.escape(title)}</h1>
      </div>
      <div style="padding:24px 28px;background:#fbf7ef;color:#15182a;">
        <p style="margin:0 0 12px;font-size:15px;">{greeting}</p>
        <p style="margin:0 0 20px;font-size:15px;line-height:1.6;">{html.escape(summary)}</p>
        <p style="margin:0 0 20px;">
          <a href="{article_url}" style="display:inline-block;background:#0b1752;color:#ffe38a;font-weight:800;text-decoration:none;padding:12px 22px;border-radius:999px;">{cta}</a>
        </p>
        <hr style="border:none;border-top:1px solid #e7dac9;margin:20px 0;" />
        <p style="margin:0;font-size:12px;color:#5c6480;line-height:1.5;">
          {footer}<br />
          <a href="{unsub_url}" style="color:#0b1752;">{unsub_label}</a>
        </p>
      </div>
    </div>
    """.strip()

    text_body = f"{greeting}\n\n{title}\n{summary}\n\n{article_url}\n\n{footer}\n{unsub_label}: {unsub_url}\n"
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
            "headers": {"List-Unsubscribe": f"<{unsub_url}>"},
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
    ap.add_argument("--lang", default="all", choices=["all", "en", "ko", "pt"])
    ap.add_argument("--dry-run", action="store_true", help="Preview recipients and localized links without sending.")
    args = ap.parse_args()

    sb_url = os.environ.get("SUPABASE_URL") or os.environ.get("PUBLIC_SUPABASE_URL")
    service_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    resend_key = os.environ.get("RESEND_API_KEY")
    sender = os.environ.get("EMAIL_FROM", "Seoul E-Land Digest <hello@seoulelanddigest.com>")

    if not sb_url or not service_key:
        print("Error: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env first.", file=sys.stderr)
        return 1

    subs = fetch_opted_in_subscribers(sb_url, service_key)
    if args.lang != "all":
        subs = [s for s in subs if s.get("preferred_lang") == args.lang]

    counts = {"en": 0, "ko": 0, "pt": 0}
    for s in subs:
        counts[s.get("preferred_lang", "en")] = counts.get(s.get("preferred_lang", "en"), 0) + 1
    print(f"Found {len(subs)} opted-in subscribers (EN={counts['en']}, KO={counts['ko']}, PT={counts['pt']}).")

    if args.dry_run:
        for s in subs:
            subj, _, _ = build_email(s, args)
            print(f"  [DRY-RUN] {s['email']} ({s['country_code']}/{s['preferred_lang']}) -> {subj}")
        return 0

    if not resend_key:
        print("Error: set RESEND_API_KEY in .env to send live emails (free at resend.com).", file=sys.stderr)
        return 1

    sent = 0
    for s in subs:
        subj, html_body, text_body = build_email(s, args)
        unsub_url = f"{SITE_ORIGIN}/unsubscribe?token={s['unsubscribe_token']}"
        try:
            send_resend(resend_key, sender, s["email"], subj, html_body, text_body, unsub_url)
            sent += 1
            print(f"  [SENT] {s['email']} ({s['preferred_lang']})")
        except Exception as exc:
            print(f"  [FAIL] {s['email']}: {exc}", file=sys.stderr)

    print(f"Done: {sent}/{len(subs)} emails delivered.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
