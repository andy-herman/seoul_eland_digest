#!/usr/bin/env python3
"""House-style linter for the Japanese edition (prompts/japanese_style.txt).

Flags what makes Japanese read as translated or machine-written, and the
mechanical rules of the house style:
  error  em dashes, semicolons, full-width digits, wrong name forms from the glossary
  warn   です・ます in narration, 彼/彼女, 〜することができる, 〜において, Latin-letter names
  info   overused attribution verbs and sentence openers

Text inside 「」 and 『』 (quotes keep the speaker's register), links, URLs,
HTML tags and code are not scanned for register rules.

Usage:
    python scripts/ja_lint.py FILE_OR_DIR [...] [--glossary prompts/japanese_glossary.json] [--quiet]
Exit code 1 when any error is found.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path

FM_RE = re.compile(r"^---\r?\n(.*?)\r?\n---\r?\n?", re.S)
QUOTE_RE = re.compile(r"「[^」\n]*」|『[^』\n]*』|\"[^\"\n]*\"")
NOISE_RE = re.compile(r"https?://\S+|<[^>\n]+>|`[^`\n]*`|\]\([^)\n]*\)|\[\[[^\]|\n]+\|?")

RULES: list[tuple[str, str, re.Pattern, str]] = [
    ("em-dash", "error", re.compile(r"[—―]"), "no em dashes; use 、 。 or a new sentence"),
    ("semicolon", "error", re.compile(r"[;；]"), "no semicolons"),
    ("fullwidth-digit", "error", re.compile(r"[０-９]"), "digits are half-width"),
    ("fullwidth-latin", "warn", re.compile(r"[Ａ-Ｚａ-ｚ]"), "Latin letters are half-width"),
    ("desu-masu", "warn", re.compile(r"(?:です|ます|でした|ました|ません)(?:。|$)"), "narration is 常体 (だ・である); keep です・ます only inside quotes"),
    ("kare", "warn", re.compile(r"彼女?ら?(?:は|が|の|を|に|も)"), "avoid 彼/彼女; repeat the name or drop the subject"),
    ("suru-koto-ga-dekiru", "warn", re.compile(r"することができ"), "use 〜できる or the plain verb"),
    ("ni-oite", "warn", re.compile(r"において|に関して|に対しての"), "use で / について / に"),
    ("hijouni", "info", re.compile(r"非常に"), "often filler; cut or be specific"),
    ("to-ieru", "warn", re.compile(r"と言えるだろう|と言えるでしょう|と思われる"), "hedge on a known fact; state it"),
    ("ai-tone", "warn", re.compile(r"重要な役割を果たし|という形で|ということになる|結論として"), "AI/translation tone"),
    ("seoul-dot", "error", re.compile(r"ソウル[・ ]イーランド"), "ソウルイーランド (no dot, no space)"),
    ("head-coach-title", "info", re.compile(r"(?:戸田|迫井)(?:光洋|深也)?ヘッドコーチ"), "is this a past job? Toda is 監督 and Sakoi コーチ at Seoul"),
]
OPENERS = re.compile(r"(?:^|。)\s*(また、|さらに、|そして、|一方で、|一方、)")
ATTRIB = re.compile(r"と(話した|語った|振り返った|明かした|強調した|意気込んだ|コメントした|述べた)")


def lint_text(path: Path, raw: str, glossary: dict | None) -> list[dict]:
    findings: list[dict] = []
    m = FM_RE.match(raw)
    offset = raw[: m.end()].count("\n") if m else 0
    body = raw[m.end():] if m else raw
    for i, line in enumerate(body.splitlines(), start=offset + 1):
        scan = NOISE_RE.sub(" ", line)
        narration = QUOTE_RE.sub("〃", scan)
        for rule_id, sev, pat, msg in RULES:
            target = narration if rule_id in ("desu-masu", "kare", "suru-koto-ga-dekiru", "ni-oite", "to-ieru", "ai-tone", "hijouni") else scan
            for hit in pat.finditer(target):
                findings.append({"file": str(path), "rule": rule_id, "severity": sev, "message": msg,
                                 "line": i, "match": hit.group(0), "context": line.strip()})
        if glossary:
            for wrong, right in glossary.get("wrong_forms", {}).items():
                if wrong and wrong in scan:
                    findings.append({"file": str(path), "rule": "glossary", "severity": "error",
                                     "message": f"use {right}", "line": i, "match": wrong, "context": line.strip()})
    openers = Counter(m.group(1) for m in OPENERS.finditer(body))
    for word, n in openers.items():
        if n >= 4:
            findings.append({"file": str(path), "rule": "opener-monotony", "severity": "info",
                             "message": f"{word} opens {n} sentences", "line": 0, "match": word, "context": ""})
    verbs = Counter(ATTRIB.findall(body))
    if verbs and verbs.most_common(1)[0][1] >= 4 and len(verbs) == 1:
        findings.append({"file": str(path), "rule": "quote-verb-monotony", "severity": "info",
                         "message": "vary attribution verbs", "line": 0, "match": verbs.most_common(1)[0][0], "context": ""})
    if m:
        fm = m.group(1)
        for key in ("title", "description"):
            v = re.search(rf"^{key}:\s*(.*)$", fm, re.M)
            if v and not re.search(r"[\u3040-\u30ff\u4e00-\u9fff]", v.group(1)):
                findings.append({"file": str(path), "rule": "frontmatter", "severity": "error",
                                 "message": f"{key} is not Japanese", "line": 0, "match": key, "context": v.group(1)[:80]})
    return findings


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("paths", nargs="+")
    ap.add_argument("--glossary", help="prompts/japanese_glossary.json")
    ap.add_argument("--quiet", action="store_true", help="hide info findings")
    a = ap.parse_args()
    glossary = json.loads(Path(a.glossary).read_text(encoding="utf-8")) if a.glossary else None
    files: list[Path] = []
    for p in map(Path, a.paths):
        files += sorted(p.rglob("*.md")) if p.is_dir() else [p]
    all_findings: list[dict] = []
    for f in files:
        xs = lint_text(f, f.read_text(encoding="utf-8"), glossary)
        if a.quiet:
            xs = [x for x in xs if x["severity"] != "info"]
        all_findings += xs
        if xs:
            print(f"== {f}")
            for x in sorted(xs, key=lambda x: (x["severity"] != "error", x["line"])):
                print(f"  {x['severity']:5} L{x['line']:<4} {x['rule']:<20} {x['match'][:20]!r:24} {x['context'][:90]}")
    errs = sum(1 for x in all_findings if x["severity"] == "error")
    warns = sum(1 for x in all_findings if x["severity"] == "warn")
    print(f"{len(files)} file(s): {errs} error(s), {warns} warning(s)")
    return 1 if errs else 0


if __name__ == "__main__":
    raise SystemExit(main())
