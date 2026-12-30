"""
Create Japanese companion versions of finished English vault content.

Same two content kinds and the same flow as translate_digest_ko.py:
  - digests   : Digests/ -> Digests-JA/
  - previews  : Scouting Report/K League 2 2026/Pre-Match Previews/ -> Pre-Match Previews-JA/

Japanese is written in two passes (transcreate, then a desk edit), checked with
scripts/ja_lint.py and scripts/ja_parity.py, and only written when the parity
check has no hard failures. House style lives in prompts/japanese_style.txt;
the glossary in prompts/japanese_glossary.json.

Quotes: Korean speakers' words reach the English as paraphrase, so they become
indirect speech or a natural Japanese rendering only where the English quotes
them. Japanese speakers (the coaching staff) are quoted verbatim only from
Japanese sources placed in research_dump/japanese_quotes.txt (one quote per
line); otherwise indirect speech.

An existing Japanese file is kept while its facts still match the English, so
hand edits survive the weekly rewrite of the latest English digest. Use
--force to re-translate anyway.

Usage:
    python scripts/translate_digest_ja.py                  # latest of each kind
    python scripts/translate_digest_ja.py --round 28       # one round (both kinds if present)
    python scripts/translate_digest_ja.py --kind previews
    python scripts/translate_digest_ja.py --all --force    # rebuild everything
"""

import argparse
import json
import re
import sys
from dataclasses import replace
from pathlib import Path

SCRIPT_DIR = Path(__file__).parent.parent.resolve()
sys.path.insert(0, str(SCRIPT_DIR))
sys.path.insert(0, str(SCRIPT_DIR / "scripts"))

# translate_digest_ko loads .env and the LLM client; reuse its plumbing.
import translate_digest_ko as ko  # noqa: E402
from modules.llm_client import build_client_from_config  # noqa: E402
from seoul_eland_digest import load_config, _format_prompt  # noqa: E402
import ja_lint  # noqa: E402
import ja_parity  # noqa: E402

PROMPTS = SCRIPT_DIR / "prompts"
JA_QUOTES = SCRIPT_DIR / "research_dump" / "japanese_quotes.txt"
DISPLAY_KEYS = ko.DISPLAY_KEYS + ("predicted_lineup_status",)

CONTENT_KINDS = {
    "digests": replace(ko.CONTENT_KINDS["digests"], target_subpath=("Digests-JA",), headings_prompt="japanese_digest"),
    "previews": replace(
        ko.CONTENT_KINDS["previews"],
        target_subpath=("Scouting Report", "K League 2 2026", "Pre-Match Previews-JA"),
        headings_prompt="japanese_preview",
    ),
}


def japanese_source_quotes() -> str:
    if not JA_QUOTES.exists():
        return ""
    return JA_QUOTES.read_text(encoding="utf-8").strip()


def translate_display_fields(frontmatter: str, client) -> str:
    """Translate display-only frontmatter values; every other key stays byte-identical."""
    values = {}
    for key in DISPLAY_KEYS:
        m = re.search(rf"^{key}:\s*(.+)$", frontmatter, re.M)
        if m:
            values[key] = m.group(1).strip()
    if not values:
        return frontmatter
    reply = client.complete(
        system_prompt="You localize frontmatter fields for a Japanese football site. Reply with JSON only.",
        user_prompt=_format_prompt((PROMPTS / "japanese_fields.txt").read_text(encoding="utf-8"),
                                   style=(PROMPTS / "japanese_style.txt").read_text(encoding="utf-8"),
                                   fields_json=json.dumps(values, ensure_ascii=False, indent=1)),
    )
    try:
        localized = json.loads(re.search(r"\{.*\}", reply, re.S).group(0))
    except (AttributeError, json.JSONDecodeError):
        print("[ja] frontmatter fields: model reply was not JSON; keeping English display fields")
        return frontmatter
    out = frontmatter
    for key, raw in values.items():
        new = localized.get(key)
        if not isinstance(new, str) or not new.strip():
            continue
        new = new.strip()
        if raw.startswith("{"):
            try:
                json.loads(new)
            except json.JSONDecodeError:
                continue
        elif len(new) >= 2 and new.startswith('"') and new.endswith('"'):
            try:
                new = json.dumps(json.loads(new), ensure_ascii=False)
            except json.JSONDecodeError:
                new = json.dumps(new[1:-1], ensure_ascii=False)
        else:
            new = json.dumps(new, ensure_ascii=False)
        out = re.sub(rf"^{key}:\s*.+$", lambda _m: f"{key}: {new}", out, count=1, flags=re.M)
    return out


def lint_summary(path_label: str, markdown: str, glossary: dict) -> tuple[list[dict], str]:
    findings = ja_lint.lint_text(Path(path_label), markdown, glossary)
    serious = [f for f in findings if f["severity"] in ("error", "warn")]
    text = "\n".join(f"- L{f['line']} [{f['severity']}] {f['rule']}: {f['message']} :: {f['context']}" for f in serious[:60])
    return serious, text


def translate_one(source: Path, target: Path, kind, client, glossary: dict, force: bool) -> str:
    english = source.read_text(encoding="utf-8")
    if target.exists() and not force:
        hard = ja_parity.compare(english, target.read_text(encoding="utf-8"))["hard"]
        if not hard:
            return "skipped"
        print(f"[ja] {kind.name}: English facts changed for {source.name} ({'; '.join(hard[:3])}); re-translating")
    frontmatter, body = ko.split_frontmatter(english)
    style = (PROMPTS / "japanese_style.txt").read_text(encoding="utf-8")
    headings = (PROMPTS / f"{kind.headings_prompt}.txt").read_text(encoding="utf-8")
    glossary_text = json.dumps({k: glossary[k] for k in ("players", "staff", "opponents", "clubs_short", "clubs_full", "places", "mascots", "supporters", "competitions") if k in glossary},
                               ensure_ascii=False)

    draft = client.complete(
        system_prompt="You are a senior Japanese football writer who rewrites English K League 2 coverage into native Japanese sports prose.",
        user_prompt=_format_prompt(headings, style=style, glossary=glossary_text,
                                   japanese_quotes=japanese_source_quotes() or "(none available: use indirect speech for Japanese speakers)",
                                   article_body=body.strip()),
    ).strip()

    japanese_fm = translate_display_fields(frontmatter, client)
    editor_prompt = (PROMPTS / "japanese_editor.txt").read_text(encoding="utf-8")
    final_body = draft
    for _ in range(2):
        candidate = f"{japanese_fm}\n{final_body}\n"
        _, lint_text = lint_summary(str(target), candidate, glossary)
        parity = ja_parity.compare(english, candidate)
        problems = lint_text + ("\n" if lint_text else "") + "\n".join(f"- HARD {h}" for h in parity["hard"])
        final_body = client.complete(
            system_prompt="You are the Japanese football desk editor (デスク). Return only the corrected Japanese markdown body.",
            user_prompt=_format_prompt(editor_prompt, style=style, english_body=body.strip(), japanese_body=final_body,
                                       problems=problems or "(the checker found nothing; edit for naturalness and accuracy)"),
        ).strip()
        if not ja_parity.compare(english, f"{japanese_fm}\n{final_body}\n")["hard"]:
            break

    final = f"{japanese_fm}\n{final_body}\n"
    parity = ja_parity.compare(english, final)
    if parity["hard"]:
        print(f"[ja] {kind.name} NOT written ({source.name}): " + "; ".join(parity["hard"]))
        return "failed"
    serious, _ = lint_summary(str(target), final, glossary)
    target.write_text(final, encoding="utf-8")
    if serious:
        print(f"[ja] {kind.name} written with {len(serious)} lint warning(s) to review: {target.name}")
    return "translated"


def main() -> int:
    parser = argparse.ArgumentParser(description="Write Japanese companions of Seoul E-Land English vault content.")
    parser.add_argument("--kind", choices=["digests", "previews", "all"], default="all")
    parser.add_argument("--round", type=int, default=None)
    parser.add_argument("--all", action="store_true")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    config = load_config(SCRIPT_DIR / "config.yaml")
    models = config["models"]
    model_config = models.get("japanese_digest", models.get("korean_digest", models.get("portuguese_digest", models["translation"])))
    client = build_client_from_config(model_config)
    glossary = json.loads((PROMPTS / "japanese_glossary.json").read_text(encoding="utf-8"))

    kinds = list(CONTENT_KINDS.values()) if args.kind == "all" else [CONTENT_KINDS[args.kind]]
    failed = 0
    for kind in kinds:
        source_dir, target_dir = ko.kind_dirs(config, kind)
        if not source_dir.exists():
            print(f"[ja] {kind.name}: source dir missing ({source_dir}); skipped")
            continue
        for source in ko.select_sources(source_dir, kind, args):
            status = translate_one(source, target_dir / source.name, kind, client, glossary, args.force)
            failed += status == "failed"
            print(f"[ja] {kind.name} {status}: {source.name}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
