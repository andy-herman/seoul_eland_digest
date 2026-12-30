#!/usr/bin/env python3
"""Fact and structure parity between an English article and its Japanese version.

Reuses the Korean checker's machinery (scripts/ko_parity.py) with Japanese
date, clock and match-minute forms:
  - frontmatter facts must match the English (display text excepted)
  - wikilink targets and h1/h2/h3 heading counts must match (hard)
  - table rows, list items, blockquotes, rules and numbers are compared (soft)

Usage:
    python scripts/ja_parity.py EN.md JA.md [--json]
    python scripts/ja_parity.py --pairs EN_DIR JA_DIR
Exit code 1 when a hard check fails.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import ko_parity as kp  # noqa: E402

TRANSLATABLE_KEYS = kp.TRANSLATABLE_KEYS | {"artAlt", "artCredit"}
JA_DATE_RE = re.compile(r"(\d{1,2})月\s?(\d{1,2})日")
JA_CHARS = re.compile(r"[\u3040-\u30ff\u4e00-\u9fff]")
KANJI_DIGITS = {"一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9, "十": 10}


def ja_numbers(text: str) -> tuple[Counter, set[int]]:
    text = kp._plain(text)
    out: Counter = Counter()

    def iso(m):
        out[f"date:{int(m.group(2))}-{int(m.group(3))}"] += 1
        return " "

    def ja(m):
        out[f"date:{int(m.group(1))}-{int(m.group(2))}"] += 1
        return " "

    text = kp.ISO_RE.sub(iso, text)
    text = JA_DATE_RE.sub(ja, text)
    for m in re.finditer(r"(午前|午後)\s?(\d{1,2})時(?:\s?(\d{1,2})分|半)?", text):
        h = int(m.group(2)) + (12 if m.group(1) == "午後" and int(m.group(2)) < 12 else 0)
        mm = m.group(3) or ("30" if m.group(0).endswith("半") else "00")
        text += f" {h}:{int(mm):02d} "
    for m in re.finditer(r"後半(?:アディショナルタイム)?\s?(\d{1,2})分", text):
        if "アディショナルタイム" not in m.group(0):
            text += f" {int(m.group(1)) + 45} "
    digits = kp._digits(text)
    digits.update(out)
    kanji = {n for ch, n in KANJI_DIGITS.items() if ch in text}
    return digits, kanji


def compare(en_md: str, ja_md: str) -> dict:
    en_fm, en_body = kp.split(en_md)
    ja_fm, ja_body = kp.split(ja_md)
    report: dict = {"hard": [], "soft": []}

    for k in sorted(set(en_fm) - TRANSLATABLE_KEYS):
        if en_fm.get(k) != ja_fm.get(k):
            report["hard"].append(f"frontmatter {k}: EN {str(en_fm.get(k))[:60]!r} vs JA {str(ja_fm.get(k))[:60]!r}")
    for k in sorted(set(ja_fm) - set(en_fm)):
        report["soft"].append(f"frontmatter key only in JA: {k}")
    for k in ("title", "description"):
        if k in en_fm and not ja_fm.get(k):
            report["hard"].append(f"frontmatter {k} missing in JA")
        elif k in en_fm and not JA_CHARS.search(ja_fm.get(k, "")):
            report["hard"].append(f"frontmatter {k} still in English: {ja_fm.get(k)!r}")

    en_links = Counter(m.group(1).strip() for m in kp.WIKI_RE.finditer(en_body))
    ja_links = Counter(m.group(1).strip() for m in kp.WIKI_RE.finditer(ja_body))
    missing = sorted(set(en_links) - set(ja_links))
    if missing:
        report["hard"].append(f"wikilink targets missing in JA: {missing}")
    extra = sorted(set(ja_links) - set(en_links))
    if extra:
        report["soft"].append(f"wikilink targets only in JA: {extra}")
    latin = [m.group(0) for m in kp.WIKI_RE.finditer(ja_body)
             if (not m.group(2) and re.search(r"[A-Za-z]", m.group(1)))
             or (m.group(2) and not JA_CHARS.search(m.group(2)) and re.search(r"[A-Za-z]{3,}", m.group(2)))]
    if latin:
        report["soft"].append(f"wikilinks shown in Latin letters on the Japanese page: {latin[:12]}")

    es, js = kp.structure(en_body), kp.structure(ja_body)
    for k in ("h1", "h2", "h3"):
        if es[k] != js[k]:
            report["hard"].append(f"{k} headings: EN {es[k]} vs JA {js[k]}")
    for k in ("table_rows", "list_items", "blockquotes", "rules"):
        if es[k] != js[k]:
            report["soft"].append(f"{k}: EN {es[k]} vs JA {js[k]}")

    en_n = kp.en_numbers(en_body)
    ja_n, kanji = ja_numbers(ja_body)
    missing_nums = []
    for tok in en_n:
        if tok.startswith("word:"):
            n = int(tok[5:])
            if ja_n.get(str(n), 0) == 0 and n not in kanji:
                missing_nums.append(f"{n} (word)")
        elif ja_n.get(tok, 0) == 0 and not (tok.isdigit() and int(tok) in kanji):
            missing_nums.append(tok.replace("score:", ""))
    if missing_nums:
        report["soft"].append(f"English numbers not found in JA ({len(missing_nums)}): {sorted(set(missing_nums), key=lambda x: (len(x), x))}")
    en_plain = {t.replace("score:", "") for t in en_n if not t.startswith("word:")} | {t[5:] for t in en_n if t.startswith("word:")}
    ja_only = [t for t in sorted({t.replace("score:", "") for t in ja_n} - en_plain, key=lambda x: (len(x), x))
               if not re.fullmatch(r"20\d\d", t)]
    if ja_only:
        report["soft"].append(f"numbers only in JA, check them ({len(ja_only)}): {ja_only}")
    report["structure"] = {"en": es, "ja": js}
    return report


def run_pair(en: Path, ja: Path, as_json: bool) -> bool:
    rep = compare(en.read_text(encoding="utf-8"), ja.read_text(encoding="utf-8"))
    ok = not rep["hard"]
    if as_json:
        print(json.dumps({"en": str(en), "ja": str(ja), **rep}, ensure_ascii=False))
    else:
        print(f"== {ja.name}: {'OK' if ok else 'FAIL'}")
        for h in rep["hard"]:
            print("  HARD", h)
        for s in rep["soft"]:
            print("  soft", s)
    return ok


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("en", nargs="?")
    ap.add_argument("ja", nargs="?")
    ap.add_argument("--pairs", nargs=2, metavar=("EN_DIR", "JA_DIR"))
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    ok = True
    if a.pairs:
        en_dir, ja_dir = map(Path, a.pairs)
        for ja in sorted(ja_dir.glob("*.md")):
            en = en_dir / ja.name
            if not en.exists():
                print(f"== {ja.name}: no English twin")
                continue
            ok &= run_pair(en, ja, a.json)
    elif a.en and a.ja:
        ok = run_pair(Path(a.en), Path(a.ja), a.json)
    else:
        ap.error("give EN.md JA.md or --pairs EN_DIR JA_DIR")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
