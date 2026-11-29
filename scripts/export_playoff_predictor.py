"""
Export the Run-In Predictor's playoff block to the site's Playoff Predictor page.

Reads   research_dump/predictor/run_in_predictor.json (run with --playoffs after Round 34)
Writes  site/src/data/playoffPredictor.generated.json

The page itself (site/src/components/PlayoffPredictor.astro) does the bracket arithmetic
in the browser from these match probabilities, so a reader can fix a semi-final result
and see the final update. Played results are entered by hand in
site/src/data/playoffPredictor.ts, never here, so a rerun cannot overwrite them.

Usage:
    uv run --with numpy --with scipy python scripts/run_in_predictor.py --sims 250000 --playoffs --half-life 240 --today 2026-11-29T20:00
    python3 scripts/export_playoff_predictor.py
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "research_dump" / "predictor" / "run_in_predictor.json"
OUT = ROOT / "site" / "src" / "data" / "playoffPredictor.generated.json"

# Engine names to the site's display names (the same ones the Tracker uses).
DISPLAY = {"Seoul E-Land": "Seoul E-Land", "Daegu": "Daegu FC", "Hwaseong": "Hwaseong FC", "Busan IPark": "Busan IPark"}


def r(x, n=4):
    return round(float(x), n)


def main():
    d = json.loads(SRC.read_text(encoding="utf-8"))
    po = d.get("playoffs")
    if not po or "seeds" not in po:
        raise SystemExit("no playoff block with fixed seeds: run run_in_predictor.py --playoffs after the last round")
    seeds = {int(k): DISPLAY.get(v, v) for k, v in po["seeds"].items()}
    semis = []
    for m in po["matches"]:
        if m["stage"] != "semi":
            continue
        semis.append({"home": DISPLAY.get(m["home"], m["home"]), "away": DISPLAY.get(m["away"], m["away"]),
                      "homeWin": r(m["home_win"]), "draw": r(m["draw"]), "awayWin": r(m["away_win"]),
                      "xg": m["xg"], "topScores": [[s, r(p, 3)] for s, p in m["top_scores"][:4]]})
    # third v sixth first
    semis.sort(key=lambda m: [k for k, v in seeds.items() if v == m["home"]][0])
    finals = [{"home": DISPLAY.get(m["home"], m["home"]), "away": DISPLAY.get(m["away"], m["away"]),
               "homeWin": r(m["home_win"]), "draw": r(m["draw"]), "awayWin": r(m["away_win"]), "xg": m["xg"]}
              for m in po["final_exact"]]
    clubs = [{"name": DISPLAY.get(c["name"], c["name"]), "seed": next(k for k, v in seeds.items() if v == DISPLAY.get(c["name"], c["name"])),
              "final": r(c["final"]), "promoted": r(c["promoted_via_playoffs"]), "k1Tie": r(c["lose_final_to_k1_tie"]),
              "semiOut": r(c["semi_out"])}
             for c in po["clubs"].values() if c["final"] > 0]
    clubs.sort(key=lambda c: c["seed"])
    out = {
        "generated": d["generated"],
        "sims": d["sims"],
        "halfLifeDays": d["half_life_days"],
        "seeds": seeds,
        "semis": semis,
        "finals": finals,
        "clubs": clubs,
        "pendingBans": d.get("pending_bans", []),
        "playoffAbsences": d.get("playoff_absences", []),
    }
    OUT.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print("wrote", OUT.relative_to(ROOT))


if __name__ == "__main__":
    main()
