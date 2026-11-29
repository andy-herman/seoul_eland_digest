"""Late-season style metrics from K League match-centre team sums.

Input: research_dump/predictor/lineups/<gameId>.json (games 194-264, Rounds ~27-33).
Pass share is used as a possession proxy. Usage: python3 late_season_style.py <research_dump_dir>
"""
import json, sys, glob
from collections import defaultdict
RD = sys.argv[1] if len(sys.argv) > 1 else "research_dump"
sched = {str(m["gameId"]): m for m in json.load(open(f"{RD}/predictor/schedules.json"))["2026"]}
names = {m["homeTeam"]: m["homeTeamName"] for m in sched.values()}
acc = defaultdict(lambda: defaultdict(float))
rounds = set()
for f in glob.glob(f"{RD}/predictor/lineups/*.json"):
    gid = f.split("/")[-1][:-5]; m = sched[gid]; rounds.add(m["roundId"])
    d = json.load(open(f))["data"]
    for side, opp, team in (("sumH", "sumA", m["homeTeam"]), ("sumA", "sumH", m["awayTeam"])):
        s, o = d[side], d[opp]
        a = acc[team]; a["n"] += 1
        for k in ("shot", "shotOnTarget", "pass", "passAcc", "airChalgWon", "tackleSuccess", "intercept", "foul", "shootingInPa", "shootingOutPa"):
            a[k] += s.get(k) or 0; a["opp_" + k] += o.get(k) or 0
print("rounds covered:", min(rounds), "-", max(rounds))
print("team    n  passShare passAcc shots-against SoT-against inBox% aerialWon/opp fouls")
for t, a in sorted(acc.items(), key=lambda kv: -kv[1]["pass"] / (kv[1]["pass"] + kv[1]["opp_pass"])):
    n = a["n"]
    print(f"{names[t]:6s} {int(n):2d}  {a['pass']/(a['pass']+a['opp_pass']):.2f}     {a['passAcc']/a['pass']:.2f}   "
          f"{a['shot']/n:4.1f}-{a['opp_shot']/n:4.1f}   {a['shotOnTarget']/n:3.1f}-{a['opp_shotOnTarget']/n:3.1f}   "
          f"{a['shootingInPa']/max(1,a['shootingInPa']+a['shootingOutPa']):.2f}   {a['airChalgWon']/n:4.1f}/{a['opp_airChalgWon']/n:4.1f}  {a['foul']/n:4.1f}")
