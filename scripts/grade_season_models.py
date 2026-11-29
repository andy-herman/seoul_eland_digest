"""
Grade every forecast the Digest published in 2026 against what actually happened.

Two kinds of grading, kept apart because they answer different questions:

1. Seoul E-Land's published calls (frozen in site/src/data/seasonTracker.ts and the
   articles): the July 12 round-by-round sheet, the September 7 revised sheet, the
   October 18 Run-In Predictor and the November 26 final-round call. Scored with hit
   rate, points error, multi-class Brier score and log loss where probabilities were
   published, and compared with naive baselines a reader could have used instead.

2. A true out-of-sample test of the Run-In Predictor engine on Rounds 30 to 34, the
   40 matches played after it was built and tuned (its own backtest used Rounds 10
   to 29). Each round is predicted from a model fitted only on matches before it.
   Weather enters as observed at kickoff rather than as forecast, which slightly
   flatters the engine; the weather effect is tiny (see the October article).

Usage:
    uv run --with numpy --with scipy python scripts/grade_season_models.py
Inputs:  research_dump/predictor/*.json (as for run_in_predictor.py)
Output:  research_dump/predictor/season_grades.json, plus a printed summary
"""

from __future__ import annotations

import json
import math
import sys
from collections import Counter
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import run_in_predictor as rip  # noqa: E402

OUT = rip.DATA / "season_grades.json"
IDX = {"W": 0, "D": 1, "L": 2}


def brier(p, o):
    """Multi-class Brier score (sum over W, D, L); 0 is perfect, 2 is the worst possible."""
    return sum((p[k] - (1.0 if k == o else 0.0)) ** 2 for k in ("W", "D", "L"))


def logloss(p, o):
    return -math.log(max(p[o], 1e-12))


def rps(p, o):
    """Ranked probability score over the ordered outcomes W, D, L."""
    cp = np.cumsum([p["W"], p["D"], p["L"]])
    co = np.cumsum([1.0 if k == o else 0.0 for k in ("W", "D", "L")])
    return float(np.sum((cp[:2] - co[:2]) ** 2) / 2)


def mean(xs):
    xs = list(xs)
    return sum(xs) / len(xs) if xs else float("nan")


# ---------------------------------------------------------------------------
# Published Seoul calls (copied from the frozen data; see seasonTracker.ts)
# ---------------------------------------------------------------------------
ACTUAL = {18: "D", 19: "W", 20: "W", 21: "D", 22: "W", 23: "D", 24: "D", 25: "W", 26: "L",
          27: "W", 28: "W", 29: "W", 31: "L", 32: "W", 33: "D", 34: "W"}
HOME = {19, 22, 23, 26, 27, 29, 32, 33}
JULY = {18: "D", 19: "W", 20: "L", 21: "L", 22: "W", 23: "W", 24: "D", 25: "L", 26: "D",
        27: "W", 28: "W", 29: "W", 31: "D", 32: "W", 33: "W", 34: "W"}
SEPT = {26: ("D", (0.38, 0.32, 0.31)), 27: ("D", (0.47, 0.30, 0.23)), 28: ("W", (0.54, 0.28, 0.19)),
        29: ("W", (0.83, 0.13, 0.04)), 31: ("L", (0.43, 0.28, 0.28)), 32: ("W", (0.68, 0.21, 0.11)),
        33: ("W", (0.59, 0.26, 0.15)), 34: ("D", (0.43, 0.32, 0.25))}
OCT = {31: (0.47, 0.30, 0.23), 32: (0.55, 0.26, 0.19), 33: (0.48, 0.31, 0.21), 34: (0.46, 0.32, 0.22)}
NOV_R34 = (0.462504, 0.308412, 0.229084)
PTS = {"W": 3, "D": 1, "L": 0}


def norm(t):
    s = sum(t)
    return {"W": t[0] / s, "D": t[1] / s, "L": t[2] / s}


def grade_calls():
    out = {}
    rounds = sorted(ACTUAL)
    # July: deterministic calls. Brier of a certain call is 0 when right and 2 when wrong.
    hits = [JULY[r] == ACTUAL[r] for r in rounds]
    conf = Counter((JULY[r], ACTUAL[r]) for r in rounds)
    baselines = {
        "always Seoul win": {r: "W" for r in rounds},
        "win at home, draw away": {r: ("W" if r in HOME else "D") for r in rounds},
    }
    out["july"] = {
        "n": len(rounds), "hits": sum(hits), "hit_rate": mean(hits),
        "predicted_points": sum(PTS[JULY[r]] for r in rounds), "actual_points": sum(PTS[ACTUAL[r]] for r in rounds),
        "predicted_record": dict(Counter(JULY.values())), "actual_record": dict(Counter(ACTUAL.values())),
        "home_pred": sum(PTS[JULY[r]] for r in rounds if r in HOME), "home_actual": sum(PTS[ACTUAL[r]] for r in rounds if r in HOME),
        "away_pred": sum(PTS[JULY[r]] for r in rounds if r not in HOME), "away_actual": sum(PTS[ACTUAL[r]] for r in rounds if r not in HOME),
        "brier_as_certain": mean(0.0 if h else 2.0 for h in hits),
        "confusion": {f"{p}->{a}": n for (p, a), n in sorted(conf.items())},
        "baselines": {k: sum(v[r] == ACTUAL[r] for r in rounds) for k, v in baselines.items()},
        "draws_called": sum(1 for r in rounds if JULY[r] == "D"),
        "draws_hit": sum(1 for r in rounds if JULY[r] == "D" and ACTUAL[r] == "D"),
        # running gap between predicted and actual cumulative points
        "max_gap": max(abs(sum(PTS[ACTUAL[x]] - PTS[JULY[x]] for x in rounds if x <= r)) for r in rounds),
    }
    # September and October: probabilistic. Compare with a flat base rate of Seoul's own
    # first-half record (9-2-5 after 16) and the league-wide home/away split.
    first_half = norm((9, 2, 5))
    for key, data in (("september", {r: v[1] for r, v in SEPT.items()}), ("october", OCT)):
        rs = sorted(data)
        ps = {r: norm(data[r]) for r in rs}
        row = {"n": len(rs),
               "brier": mean(brier(ps[r], ACTUAL[r]) for r in rs),
               "logloss": mean(logloss(ps[r], ACTUAL[r]) for r in rs),
               "rps": mean(rps(ps[r], ACTUAL[r]) for r in rs),
               "p_on_actual": {r: round(ps[r][ACTUAL[r]], 3) for r in rs},
               "expected_points": sum(3 * ps[r]["W"] + ps[r]["D"] for r in rs),
               "actual_points": sum(PTS[ACTUAL[r]] for r in rs),
               "baseline_first_half_brier": mean(brier(first_half, ACTUAL[r]) for r in rs),
               "baseline_uniform_brier": mean(brier(norm((1, 1, 1)), ACTUAL[r]) for r in rs),
               "baseline_first_half_logloss": mean(logloss(first_half, ACTUAL[r]) for r in rs)}
        if key == "september":
            row["hits"] = sum(SEPT[r][0] == ACTUAL[r] for r in rs)
        else:
            row["hits"] = sum(max(ps[r], key=ps[r].get) == ACTUAL[r] for r in rs)
        out[key] = row
    p = norm(NOV_R34)
    out["november_r34"] = {"p_seoul_win": p["W"], "called_score": "1-1", "actual": "W 2-0",
                           "brier": brier(p, "W"), "logloss": logloss(p, "W")}
    return out


# Final-table forecasts: (club, forecast points). Actual from the final table.
FINAL_ACTUAL = {"Suwon Samsung": 70, "Suwon FC": 64, "Seoul E-Land": 61, "Daegu": 60, "Hwaseong": 51, "Busan IPark": 50}
FINAL_POS = {"Suwon Samsung": 1, "Suwon FC": 2, "Seoul E-Land": 3, "Daegu": 4, "Hwaseong": 5, "Busan IPark": 6}
TABLE_FORECASTS = {
    # Season Tracker expected-points model, first full run (2026-08-02, after Round 21)
    "august_tracker": {"Suwon Samsung": 61, "Seoul E-Land": 60, "Busan IPark": 60, "Suwon FC": 59, "Hwaseong": 54, "Daegu": 54},
    # Run-In Predictor, average final totals (2026-10-18, after Round 29)
    "october_run_in": {"Suwon Samsung": 68.0, "Suwon FC": 63.6, "Seoul E-Land": 61.1, "Daegu": 57.9},
}
# Probability forecasts of Seoul's final position (1st..4th); outcome: 3rd.
POSITION_FORECASTS = {
    "2026-10-18 Run-In Predictor": {1: 0.02, 2: 0.21, 3: 0.55, 4: 0.21, 5: 0.01},
    "2026-11-26 Playoff Picture": {1: 0.0, 2: 0.0, 3: 0.25, 4: 0.75},
}
TOP2_PATH = [("2026-09-07", 0.37), ("2026-09-20", 0.23), ("2026-10-11", 0.18), ("2026-10-18", 0.23),
             ("2026-10-26", 0.34), ("2026-11-01", 0.13), ("2026-11-07", 0.08), ("2026-11-26", 0.0)]


def spearman(a, b):
    keys = list(a)
    ra = {k: r for r, k in enumerate(sorted(keys, key=lambda k: -a[k]), 1)}
    rb = {k: r for r, k in enumerate(sorted(keys, key=lambda k: -b[k]), 1)}
    n = len(keys)
    return 1 - 6 * sum((ra[k] - rb[k]) ** 2 for k in keys) / (n * (n * n - 1))


def grade_tables():
    out = {}
    for key, fc in TABLE_FORECASTS.items():
        errs = {k: FINAL_ACTUAL[k] - v for k, v in fc.items()}
        out[key] = {"errors": errs, "mae": mean(abs(e) for e in errs.values()),
                    "bias": mean(errs.values()), "spearman": spearman(fc, FINAL_ACTUAL)}
    out["position"] = {}
    for key, dist in POSITION_FORECASTS.items():
        # ranked probability score over places 1 to 6 (0 is perfect)
        rps_pos = sum((sum(dist.get(k, 0) for k in range(1, j + 1)) - (1.0 if j >= 3 else 0.0)) ** 2 for j in range(1, 6)) / 5
        out["position"][key] = {"p_third": dist[3], "brier_third": (1 - dist[3]) ** 2, "rps": rps_pos}
    out["top2_brier"] = {d: p ** 2 for d, p in TOP2_PATH}
    out["top2_brier_mean"] = mean(p ** 2 for _, p in TOP2_PATH)
    return out


# ---------------------------------------------------------------------------
# Out-of-sample test of the engine, Rounds 30-34 of 2026
# ---------------------------------------------------------------------------
def holdout(rounds=range(30, 35), half_life=240.0, h2h_weight=0.10):
    played, _ = rip.load_matches()
    weather = rip.Weather(rip.load_json("weather.json"))
    ctx = rip.load_context()
    teams = sorted({m["home"] for m in played} | {m["away"] for m in played})
    refs = sorted({m["ref"] for m in played if m.get("ref")})
    cfg = dict(team_home=True, coach=True, ref_goals=False, weather=True, h2h_weight=h2h_weight)
    targets = [m for m in played if m["year"] == 2026 and m["round"] in rounds]
    prior = [m for m in played if m["year"] in (2024, 2025)]
    base = Counter(0 if m["hg"] > m["ag"] else 1 if m["hg"] == m["ag"] else 2 for m in prior)
    base_p = tuple(base[i] / len(prior) for i in range(3))
    rows = []
    for rnd in rounds:
        ms = [m for m in targets if m["round"] == rnd]
        if not ms:
            continue
        cutoff = min(m["when"] for m in ms)
        train = [m for m in played if m["when"] < cutoff]
        train26 = [m for m in train if m["year"] == 2026]
        wx_tr = [weather.observed(m["venue"], m["when"]) if m["year"] == 2026 else None for m in train]
        h2h_tr = [rip.h2h_value(played, m["home"], m["away"], m["when"])[0] for m in train]
        mdl = rip.Model(teams, refs, [c for c in ctx.get("coach_changes", []) if c["since"] < cutoff])
        mdl.fit(train, rip.time_weights(train, cutoff, half_life), cfg, h2h_tr, wx_tr)
        for m in ms:
            h2h = rip.h2h_value(played, m["home"], m["away"], m["when"])[0]
            lh, la = mdl.rates(m["home"], m["away"], m["when"], h2h=h2h, wx=weather.observed(m["venue"], m["when"]))
            eng = rip.outcome_probs(lh, la, rip.RHO, rip.DRAW_BOOST)
            old = rip.baseline_probs(train26, m)
            o = 0 if m["hg"] > m["ag"] else 1 if m["hg"] == m["ag"] else 2
            rows.append({"round": rnd, "home": rip.NAME[m["home"]], "away": rip.NAME[m["away"]],
                         "score": f"{m['hg']}-{m['ag']}", "o": o, "engine": eng, "old": old, "base": base_p})

    def score(key):
        ps = [r[key] for r in rows if r[key]]
        os_ = [r["o"] for r in rows if r[key]]
        lab = ("W", "D", "L")
        dicts = [{lab[i]: p[i] for i in range(3)} for p in ps]
        outs = [lab[o] for o in os_]
        return {"n": len(ps),
                "logloss": mean(logloss(d, o) for d, o in zip(dicts, outs)),
                "brier": mean(brier(d, o) for d, o in zip(dicts, outs)),
                "rps": mean(rps(d, o) for d, o in zip(dicts, outs)),
                "accuracy": mean(max(d, key=d.get) == o for d, o in zip(dicts, outs)),
                "mean_p_draw": mean(d["D"] for d in dicts), "draw_rate": mean(o == "D" for o in outs),
                "mean_p_home": mean(d["W"] for d in dicts), "home_rate": mean(o == "W" for o in outs)}

    res = {k: score(k) for k in ("engine", "old", "base")}
    # paired difference in log loss, engine minus each baseline, with a standard error
    for other in ("old", "base"):
        diffs = [(-math.log(max(r["engine"][r["o"]], 1e-12))) - (-math.log(max(r[other][r["o"]], 1e-12)))
                 for r in rows if r[other]]
        sd = float(np.std(diffs, ddof=1)) if len(diffs) > 1 else float("nan")
        res[f"engine_minus_{other}"] = {"mean": mean(diffs), "se": sd / math.sqrt(len(diffs)),
                                        "engine_better_in": sum(d < 0 for d in diffs), "n": len(diffs)}
    # calibration: bins of forecast probability over all three outcomes
    bins = [(0, 0.2), (0.2, 0.35), (0.35, 0.5), (0.5, 1.01)]
    cal = []
    for lo, hi in bins:
        pts = [(r["engine"][i], 1.0 if r["o"] == i else 0.0) for r in rows for i in range(3) if lo <= r["engine"][i] < hi]
        if pts:
            cal.append({"bin": f"{lo:.2f}-{min(hi, 1):.2f}", "n": len(pts), "mean_p": mean(p for p, _ in pts),
                        "observed": mean(y for _, y in pts)})
    res["calibration"] = cal
    res["rows"] = [{k: (list(v) if isinstance(v, tuple) else v) for k, v in r.items()} for r in rows]
    return res


def main():
    result = {"calls": grade_calls(), "tables": grade_tables(), "holdout_r30_r34": holdout()}
    OUT.write_text(json.dumps(result, indent=1, ensure_ascii=False, default=float), encoding="utf-8")
    c, t, h = result["calls"], result["tables"], result["holdout_r30_r34"]
    j = c["july"]
    print(f"July sheet: {j['hits']}/{j['n']} ({j['hit_rate']:.0%}); points {j['predicted_points']} called v {j['actual_points']} real; "
          f"home {j['home_pred']} v {j['home_actual']}, away {j['away_pred']} v {j['away_actual']}; baselines {j['baselines']}; "
          f"draws {j['draws_hit']}/{j['draws_called']}; max running gap {j['max_gap']}")
    print("  confusion (call->result):", j["confusion"])
    for k in ("september", "october"):
        r = c[k]
        print(f"{k}: hits {r['hits']}/{r['n']}  Brier {r['brier']:.3f} (first-half base {r['baseline_first_half_brier']:.3f}, "
              f"uniform {r['baseline_uniform_brier']:.3f})  log loss {r['logloss']:.3f} (base {r['baseline_first_half_logloss']:.3f})  "
              f"exp pts {r['expected_points']:.1f} v {r['actual_points']}  p on actual {r['p_on_actual']}")
    print("R34 call:", c["november_r34"])
    for k in TABLE_FORECASTS:
        r = t[k]
        print(f"{k}: MAE {r['mae']:.2f}  bias {r['bias']:+.2f}  spearman {r['spearman']:.2f}  errors {r['errors']}")
    print("position:", t["position"])
    print(f"top-two Brier (mean over {len(TOP2_PATH)} published numbers): {t['top2_brier_mean']:.3f}")
    for k in ("engine", "old", "base"):
        r = h[k]
        print(f"holdout {k:<6} n={r['n']} logloss {r['logloss']:.3f} brier {r['brier']:.3f} rps {r['rps']:.3f} "
              f"acc {r['accuracy']:.0%} p(draw) {r['mean_p_draw']:.2f} v {r['draw_rate']:.2f}  p(home) {r['mean_p_home']:.2f} v {r['home_rate']:.2f}")
    for other in ("old", "base"):
        d = h[f"engine_minus_{other}"]
        print(f"engine - {other}: {d['mean']:+.3f} (se {d['se']:.3f}), better in {d['engine_better_in']}/{d['n']}")
    print("calibration:", h["calibration"])
    print("wrote", OUT)


if __name__ == "__main__":
    main()
