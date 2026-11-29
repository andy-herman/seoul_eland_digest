"""Seoul E-Land 2026 season profile from K League event data.

Inputs (private, gitignored): research_dump/predictor/schedules.json and
research_dump/r34_kit/api/info_all.json (K League match centre events for
games 1-264, i.e. Rounds 1-33). Round 34 results are added by hand below.
Usage: python3 season_profile.py <research_dump_dir>
"""
import json, sys, math
from collections import defaultdict, Counter

RD = sys.argv[1] if len(sys.argv) > 1 else "research_dump"
sched = json.load(open(f"{RD}/predictor/schedules.json"))
info = json.load(open(f"{RD}/r34_kit/api/info_all.json"))
SE = "K31"
FOCUS = {"K31": "Seoul E-Land", "K06": "Busan", "K17": "Daegu", "K39": "Hwaseong"}
# Round 34 (2026-11-28/29), from Star News / Best Eleven round-ups cited in the brief
R34 = [("K20", "K31", 0, 2), ("K38", "K17", 1, 1), ("K34", "K06", 0, 0), ("K36", "K39", 0, 1)]

def games(year):
    out = []
    for m in sched[str(year)]:
        if m["endYn"] != "Y" or m.get("isSemiPlayOff") == "Y" or m.get("homeGoal") is None:
            continue
        if m["meetName"] and "플레이오프" in m["meetName"]:
            continue
        out.append(dict(gid=str(m["gameId"]), rnd=m["roundId"], date=m["gameDate"], h=m["homeTeam"], a=m["awayTeam"],
                        hg=m["homeGoal"], ag=m["awayGoal"], att=m.get("audienceQty")))
    return out

G26 = games(2026)
for i, (h, a, hg, ag) in enumerate(R34):
    G26.append(dict(gid=f"r34_{i}", rnd=34, date="2026.11.29", h=h, a=a, hg=hg, ag=ag, att=None))
names = {}
for m in sched["2026"]:
    names[m["homeTeam"]] = m["homeTeamName"]

def ev(gid):
    g = info.get(gid)
    if not g:
        return []
    out = []
    for half in ("firstHalf", "secondHalf"):
        for e in g.get(half) or []:
            base = 0 if e["halfType"] == 1 else 45
            out.append(dict(e, minute=base + e["timeMin"] + (1 if e["timeSec"] else 0) if e["timeMin"] < 45 or e["halfType"] == 2 else 45 + 0.5))
    return out

def goal_events(gid):
    """(minute, team scoring) including own goals credited to the other side."""
    g = info.get(gid)
    res = []
    for e in ev(gid):
        if e["eventName"] == "득점":
            res.append((e["halfType"], e["timeMin"], e["timeSec"], e["teamId"], e["playerName"], e["playerId"]))
        elif e["eventName"] == "자책골":
            res.append((e["halfType"], e["timeMin"], e["timeSec"], "OG:" + e["teamId"], e["playerName"], e["playerId"]))
    return sorted(res, key=lambda x: (x[0], x[1], x[2]))

def absmin(half, mn):
    return mn + 1 if half == 1 else 45 + mn + 1

def section(t):
    print("\n## " + t)

# ---------- 1. Table ----------
section("Final table (R1-R34)")
tab = defaultdict(lambda: dict(p=0, w=0, d=0, l=0, gf=0, ga=0, pts=0))
for g in G26:
    for t, gf, ga in ((g["h"], g["hg"], g["ag"]), (g["a"], g["ag"], g["hg"])):
        r = tab[t]; r["p"] += 1; r["gf"] += gf; r["ga"] += ga
        if gf > ga: r["w"] += 1; r["pts"] += 3
        elif gf == ga: r["d"] += 1; r["pts"] += 1
        else: r["l"] += 1
order = sorted(tab, key=lambda t: (-tab[t]["pts"], -tab[t]["gf"], -(tab[t]["gf"] - tab[t]["ga"])))
for i, t in enumerate(order, 1):
    r = tab[t]
    print(f"{i:2d} {names[t]:6s} P{r['p']} {r['w']}-{r['d']}-{r['l']} {r['gf']}-{r['ga']} {r['pts']}  (R34 incomplete for teams not in R34 list)")

# ---------- 2. Opponent-adjusted Poisson ratings ----------
section("Opponent-adjusted Poisson ratings (2026, all matches; and since R16)")
def fit(gs, iters=300):
    teams = sorted({g["h"] for g in gs} | {g["a"] for g in gs})
    att = {t: 0.0 for t in teams}; de = {t: 0.0 for t in teams}; ha = 0.1; mu = 0.2
    for _ in range(iters):
        for t in teams:
            num = sum(g["hg"] for g in gs if g["h"] == t) + sum(g["ag"] for g in gs if g["a"] == t)
            den = sum(math.exp(mu + ha + de[g["a"]]) for g in gs if g["h"] == t) + sum(math.exp(mu + de[g["h"]]) for g in gs if g["a"] == t)
            att[t] = math.log((num + 0.5) / (den + 0.5 * math.exp(mu)))
        m = sum(att.values()) / len(att); att = {t: v - m for t, v in att.items()}
        for t in teams:
            num = sum(g["ag"] for g in gs if g["h"] == t) + sum(g["hg"] for g in gs if g["a"] == t)
            den = sum(math.exp(mu + att[g["a"]]) for g in gs if g["h"] == t) + sum(math.exp(mu + ha + att[g["h"]]) for g in gs if g["a"] == t)
            de[t] = math.log((num + 0.5) / (den + 0.5 * math.exp(mu)))
        m = sum(de.values()) / len(de); de = {t: v - m for t, v in de.items()}
        hgs = sum(g["hg"] for g in gs); ags = sum(g["ag"] for g in gs)
        eh = sum(math.exp(att[g["h"]] + de[g["a"]]) for g in gs); ea = sum(math.exp(att[g["a"]] + de[g["h"]]) for g in gs)
        mu = math.log((hgs + ags) / (eh * math.exp(ha) + ea)); ha = math.log(hgs / eh) - mu
    return att, de, mu, ha
for label, gs in (("full season", G26), ("R16-R34 (back-four era)", [g for g in G26 if g["rnd"] >= 16])):
    att, de, mu, ha = fit(gs)
    base = math.exp(mu)
    print(f"-- {label}: league base {base:.2f} goals per side, home factor x{math.exp(ha):.2f}")
    rows = sorted(att, key=lambda t: -(math.exp(mu + att[t]) - math.exp(mu + de[t])))
    for t in rows:
        gfx = math.exp(mu + att[t]); gax = math.exp(mu + de[t])
        tag = " <" if t in FOCUS else ""
        print(f"   {names[t]:6s} xGF {gfx:.2f} xGA {gax:.2f} net {gfx-gax:+.2f}{tag}")

# ---------- 3. Seoul match-state analysis ----------
section("Seoul goal timing, game states, leads lost (R1-R33 events; R34 added as 2-0)")
bins = [(1, 15), (16, 30), (31, 45), (46, 60), (61, 75), (76, 90)]
def b(mn):
    mn = min(mn, 90)
    for lo, hi in bins:
        if lo <= mn <= hi: return f"{lo}-{hi}"
    return "1-15"
def team_profile(T):
    gf = Counter(); ga = Counter(); first = Counter(); ppg_first = defaultdict(list)
    led_not_won = []; trailed_won = []; late_for = late_against = 0; ht = Counter(); sot_f = sot_a = 0; n_ev = 0
    home = dict(p=0, pts=0, gf=0, ga=0); away = dict(p=0, pts=0, gf=0, ga=0)
    sub_goals = 0; tot_goals = 0
    for g in G26:
        if T not in (g["h"], g["a"]): continue
        isH = g["h"] == T; my, op = (g["hg"], g["ag"]) if isH else (g["ag"], g["hg"])
        pts = 3 if my > op else 1 if my == op else 0
        rec = home if isH else away; rec["p"] += 1; rec["pts"] += pts; rec["gf"] += my; rec["ga"] += op
        gl = goal_events(g["gid"])
        if not gl and (my + op) > 0: continue
        n_ev += 1
        evs = ev(g["gid"])
        subs_in = {e["playerId2"] for e in evs if e["eventName"] == "교체" and e["teamId"] == T}
        for e in evs:
            if e["eventName"] == "유효슈팅":
                if e["teamId"] == T: sot_f += 1
                else: sot_a += 1
        s_my = s_op = 0; maxlead = 0; minlead = 0; firstby = None; htm = hto = 0
        for half, mn, sec, team, pname, pid in gl:
            mine = (team == T) or (team.startswith("OG:") and team[3:] != T)
            m_abs = absmin(half, mn)
            if mine:
                s_my += 1; gf[b(m_abs)] += 1; tot_goals += 1
                if pid in subs_in and not team.startswith("OG:"): sub_goals += 1
                if m_abs >= 76: late_for += 1
            else:
                s_op += 1; ga[b(m_abs)] += 1
                if m_abs >= 76: late_against += 1
            if half == 1:
                htm, hto = s_my, s_op
            if firstby is None: firstby = "for" if mine else "against"
            maxlead = max(maxlead, s_my - s_op); minlead = min(minlead, s_my - s_op)
        if gl and gl[-1][0] == 1: htm, hto = s_my, s_op
        firstby = firstby or "none"
        first[firstby] += 1; ppg_first[firstby].append(pts)
        ht["led" if htm > hto else "level" if htm == hto else "trailed"] += 1
        if maxlead > 0 and pts < 3: led_not_won.append((g["rnd"], names[g["a"] if isH else g["h"]], f"{my}-{op}", 3 - pts))
        if minlead < 0 and pts > 0: trailed_won.append((g["rnd"], names[g["a"] if isH else g["h"]], f"{my}-{op}", pts))
    return dict(gf=gf, ga=ga, first=first, ppg_first={k: (len(v), sum(v) / len(v)) for k, v in ppg_first.items()},
                led_not_won=led_not_won, trailed_won=trailed_won, late_for=late_for, late_against=late_against,
                ht=ht, sot_f=sot_f, sot_a=sot_a, n_ev=n_ev, home=home, away=away, sub_goals=sub_goals, tot_goals=tot_goals)
profiles = {t: team_profile(t) for t in FOCUS}
# league-wide late-goal and SoT baselines
for T, P in profiles.items():
    print(f"\n### {FOCUS[T]}")
    print("  goals for by 15-min bin  ", [P['gf'][f'{lo}-{hi}'] for lo, hi in bins])
    print("  goals against by bin      ", [P['ga'][f'{lo}-{hi}'] for lo, hi in bins])
    print(f"  76'+: for {P['late_for']} / against {P['late_against']}")
    print("  first goal:", dict(P['first']), "ppg by first goal:", {k: (n, round(v, 2)) for k, (n, v) in P['ppg_first'].items()})
    print("  half-time state:", dict(P['ht']))
    pl = sum(x[3] for x in P['led_not_won'])
    print(f"  led but did not win: {len(P['led_not_won'])} matches, {pl} points dropped:", P['led_not_won'])
    pr = sum(x[3] for x in P['trailed_won'])
    print(f"  trailed but took points: {len(P['trailed_won'])} matches, {pr} points:", P['trailed_won'])
    n = P['n_ev']
    print(f"  shots on target (event feed, {n} matches with events): for {P['sot_f']} ({P['sot_f']/n:.2f}/g) against {P['sot_a']} ({P['sot_a']/n:.2f}/g)")
    h, a = P['home'], P['away']
    print(f"  home P{h['p']} {h['pts']} pts ({h['pts']/h['p']:.2f}) {h['gf']}-{h['ga']} | away P{a['p']} {a['pts']} pts ({a['pts']/a['p']:.2f}) {a['gf']}-{a['ga']}")
    print(f"  goals by substitutes: {P['sub_goals']} of {P['tot_goals']} (event-feed matches only, own goals excluded from sub count)")

# league SoT conversion and save rates (PDO-like)
section("Finishing and goalkeeping vs shots on target, all teams (R1-R33)")
sf = Counter(); sa = Counter(); gfm = Counter(); gam = Counter()
for g in G26:
    if g["gid"] not in info: continue
    for e in ev(g["gid"]):
        if e["eventName"] == "유효슈팅":
            sf[e["teamId"]] += 1; sa[g["a"] if e["teamId"] == g["h"] else g["h"]] += 1
    gfm[g["h"]] += g["hg"]; gam[g["h"]] += g["ag"]; gfm[g["a"]] += g["ag"]; gam[g["a"]] += g["hg"]
rows = []
for t in sf:
    conv = gfm[t] / sf[t]; save = 1 - gam[t] / sa[t]
    rows.append((t, sf[t], sa[t], conv, save, conv + save))
lg_conv = sum(gfm.values()) / sum(sf.values())
print(f"league goals per SoT: {lg_conv:.3f}  (note: K League feed may count goals separately from 'shots on target'; ratios are for relative comparison)")
for t, s1, s2, c, sv, pdo in sorted(rows, key=lambda r: -r[1] / max(1, r[1] + r[2])):
    tag = " <" if t in FOCUS else ""
    print(f"   {names[t]:6s} SoT {s1:3d}-{s2:3d} share {s1/(s1+s2):.2f}  G/SoT {c:.2f}  1-GA/SoTA {sv:.2f}  sum {pdo:.2f}{tag}")

# ---------- 4. Head to head 2024-2026 ----------
section("Head-to-head, league, 2024-2026")
for y in (2024, 2025, 2026):
    gs = games(y) if y != 2026 else G26
    for opp in ("K06", "K17", "K39"):
        for g in gs:
            if {g["h"], g["a"]} == {SE, opp}:
                print(f"  {y} R{g['rnd']:>2} {g['date']} {names.get(g['h'], g['h'])} {g['hg']}-{g['ag']} {names.get(g['a'], g['a'])}")

# ---------- 5. Form, last 10 ----------
section("Last 10 league matches")
for T in FOCUS:
    gs = sorted([g for g in G26 if T in (g["h"], g["a"])], key=lambda g: (g["date"], g["rnd"]))[-10:]
    s = []; pts = 0; gfx = gax = 0
    for g in gs:
        isH = g["h"] == T; my, op = (g["hg"], g["ag"]) if isH else (g["ag"], g["hg"])
        r = "W" if my > op else "D" if my == op else "L"; pts += 3 if r == "W" else 1 if r == "D" else 0
        gfx += my; gax += op
        s.append(f"{r}{my}-{op}{'h' if isH else 'a'}")
    print(f"  {FOCUS[T]:12s} {' '.join(s)}  = {pts} pts, {gfx}-{gax}")

# ---------- 6. Independent cross-check of the playoff numbers ----------
section("Poisson cross-check: Seoul at home (draw = Seoul through)")
from math import exp, factorial
def probs(lh, la, cap=10):
    pw = pd = pl = 0.0
    for i in range(cap):
        for j in range(cap):
            p = exp(-lh) * lh**i / factorial(i) * exp(-la) * la**j / factorial(j)
            if i > j: pw += p
            elif i == j: pd += p
            else: pl += p
    return pw, pd, pl
for label, gs in (("full season", G26), ("R16-R34", [g for g in G26 if g["rnd"] >= 16])):
    att, de, mu, ha = fit(gs)
    for opp in ("K06", "K17", "K39"):
        lh = exp(mu + ha + att[SE] + de[opp]); la = exp(mu + att[opp] + de[SE])
        w, d, l = probs(lh, la)
        print(f"  {label:11s} v {FOCUS[opp]:8s} xG {lh:.2f}-{la:.2f}  W {w:.2f} D {d:.2f} L {l:.2f}  through {w+d:.2f}")
