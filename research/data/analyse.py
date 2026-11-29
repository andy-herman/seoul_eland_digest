import math, re, numpy as np
from scipy.optimize import minimize
from scipy.stats import poisson
import history as H

G = np.arange(0, 12)

def gdpg(r): P, W, D, L, GF, GA = r; return (GF - GA) / P
def gfpg(r): return r[4] / r[0]
def gapg(r): return r[5] / r[0]

# ---------- 1. K1 2026 ratings for Gwangju (time-decayed Poisson, opponent-adjusted) ----------
rows = []
for line in open('k1_2026_results.txt'):
    if line.startswith('#'): continue
    for x in line.strip().split(','):
        if not x: continue
        d, h, hg, ag, a = re.match(r'(\d{4})([A-Z]{3})(\d)(\d)([A-Z]{3})$', x).groups()
        rows.append((int(d[:2]) * 30.4 + int(d[2:]), h, a, int(hg), int(ag)))
teams = sorted({r[1] for r in rows} | {r[2] for r in rows}); ix = {t: i for i, t in enumerate(teams)}; n = len(teams)
NOW = 11 * 30.4 + 29

def fit_k1(half_life):
    w = np.array([0.5 ** ((NOW - r[0]) / half_life) if half_life else 1.0 for r in rows])
    def nll(th):
        att = np.append(th[:n - 1], -th[:n - 1].sum()); de = np.append(th[n - 1:2 * n - 2], -th[n - 1:2 * n - 2].sum())
        mu, hm = th[-2], th[-1]; s = 0
        for wi, (_, h, a, hg, ag) in zip(w, rows):
            lh = math.exp(mu + hm + att[ix[h]] + de[ix[a]]); la = math.exp(mu + att[ix[a]] + de[ix[h]])
            s -= wi * (hg * math.log(lh) - lh + ag * math.log(la) - la)
        return s + 2.0 * (th[:2 * n - 2] ** 2).sum()  # light ridge
    th = minimize(nll, np.zeros(2 * n), method='L-BFGS-B').x
    att = np.append(th[:n - 1], -th[:n - 1].sum()); de = np.append(th[n - 1:2 * n - 2], -th[n - 1:2 * n - 2].sum())
    mu, hm = th[-2], th[-1]
    # expected GD per game vs an average K1 side on neutral ground
    base = math.exp(mu + hm / 2)
    out = {t: base * (math.exp(att[ix[t]]) - math.exp(de[ix[t]])) for t in teams}
    return out, mu, hm

print("== K1 2026: opponent-adjusted expected GD/game vs average K1 side ==")
k1r = {}
for hl in (None, 240, 120, 60):
    r, mu, hm = fit_k1(hl); k1r[hl] = r
    srt = sorted(r.items(), key=lambda kv: kv[1])
    print(f"half-life {hl}: GWA {r['GWA']:+.2f}  BUC {r['BUC']:+.2f}  GIM {r['GIM']:+.2f}  POH {r['POH']:+.2f} | home adv {hm:.2f}")
# Gwangju split by period, opponent-adjusted using full-season ratings of opponents
r_full, mu, hm = fit_k1(None)

# ---------- 2. Cross-league model fitted to the 16 ties ----------
# Each team's strength s = season GD/game in own league. Goal rate in a leg:
#  log lam_K1 = m + h*[K1 home] + (b*(s1 - s2) + delta)/2 ; log lam_K2 = m + h*[K2 home] - (...)/2
# where b converts the GD/game gap into a log-rate gap. Fix m from typical scoring; fit delta (and optionally b).
legs = []
for t in H.TIES:
    s1, s2 = gdpg(t['k1r']), gdpg(t['k2r'])
    for i, (g1, g2) in enumerate(t['legs']):
        frac = 1.0 + (1 / 3 if (i == 1 and t.get('et2')) else 0)
        legs.append((s1, s2, i == 1, g1, g2, frac))
tot = sum(g1 + g2 for *_, g1, g2, f in legs); mins = sum(f for *_, f in legs)
print(f"\n== Ties: {len(H.TIES)} ties, {len(legs)} legs, {tot} goals, {tot/mins/2:.2f} goals per side per 90 ==")
print("K2 wins:", sum(t['winner'] == 'K2' for t in H.TIES), "of", len(H.TIES))
print("mean K1 s:", np.mean([gdpg(t['k1r']) for t in H.TIES]).round(2), " mean K2 s:", np.mean([gdpg(t['k2r']) for t in H.TIES]).round(2))
for t in H.TIES:
    print(f"  {t['y']} {t['k1']:14s} s={gdpg(t['k1r']):+.2f}  v {t['k2']:14s} s={gdpg(t['k2r']):+.2f}  winner {t['winner']}")

HOME = 0.12  # log home advantage per side, roughly K League norm (K1 2026 fit gives similar)

def leg_nll(params, fix_b=None):
    m, delta = params[0], params[1]; b = fix_b if fix_b is not None else params[2]
    s = 0
    for s1, s2, k1home, g1, g2, f in legs:
        z = (b * (s1 - s2) + delta) / 2
        l1 = f * math.exp(m + (HOME / 2 if k1home else -HOME / 2) + z)
        l2 = f * math.exp(m + (-HOME / 2 if k1home else HOME / 2) - z)
        s -= g1 * math.log(l1) - l1 + g2 * math.log(l2) - l2
    return s

# b prior: within-league, a 1.0 GD/game gap between sides is worth roughly 0.6 goals/game of expected GD
# after regression to the mean; on log scale that is ~0.6/1.25 = 0.48. We fit with b fixed, then free.
for fb in (0.3, 0.48, 0.7):
    res = minimize(lambda p: leg_nll(p, fb), [0.2, 0.0]); m, d = res.x
    # profile-likelihood 80% interval for delta
    best = res.fun; grid = np.linspace(-1.2, 1.2, 241); prof = []
    for dd in grid:
        r2 = minimize(lambda p: leg_nll([p[0], dd], fb), [m]); prof.append(r2.fun - best)
    prof = np.array(prof); inside = grid[prof < 0.82]  # chi2(1) 80% /2 = 0.82
    print(f"b={fb}: m={m:.3f} delta(K1 edge, log-rate)={d:+.3f}  80% CI [{inside.min():+.2f},{inside.max():+.2f}]")
res = minimize(lambda p: leg_nll(p), [0.2, 0.0, 0.48]); print("free b fit:", res.x.round(3))


# ---------- 3. Tie simulation ----------
def tie_prob(s1, s2, m, delta, b, et_share=1/3):
    """P(K2 side wins). leg1 at K2 ground, leg2 at K1 ground, aggregate, ET then 50/50 pens."""
    z = (b * (s1 - s2) + delta) / 2
    l1a = math.exp(m - HOME / 2 + z); l2a = math.exp(m + HOME / 2 - z)  # leg1: K1 away
    l1b = math.exp(m + HOME / 2 + z); l2b = math.exp(m - HOME / 2 - z)  # leg2: K1 home
    p1 = np.outer(poisson.pmf(G, l1a), poisson.pmf(G, l2a)); p2 = np.outer(poisson.pmf(G, l1b), poisson.pmf(G, l2b))
    d1 = {}; d2 = {}
    for i in G:
        for j in G: d1[i - j] = d1.get(i - j, 0) + p1[i, j]; d2[i - j] = d2.get(i - j, 0) + p2[i, j]
    k2 = tie_ = 0
    for a, pa in d1.items():
        for c, pc in d2.items():
            if a + c < 0: k2 += pa * pc
            elif a + c == 0: tie_ += pa * pc
    pe = np.outer(poisson.pmf(G, l1b * et_share), poisson.pmf(G, l2b * et_share))
    k2_et = np.triu(pe, 1).sum(); dr = np.trace(pe)
    return k2 + tie_ * (k2_et + 0.5 * dr)

# in-sample check: average predicted K2 win prob vs actual
for fb in (0.48,):
    m, d = minimize(lambda p: leg_nll(p, fb), [0.2, 0.0]).x
    ps = [tie_prob(gdpg(t['k1r']), gdpg(t['k2r']), m, d, fb) for t in H.TIES]
    ys = [t['winner'] == 'K2' for t in H.TIES]
    print(f"\nin-sample mean predicted K2 win {np.mean(ps):.3f} vs actual {np.mean(ys):.3f}; Brier {np.mean((np.array(ps)-ys)**2):.3f} vs base-rate Brier {np.mean((np.mean(ys)-np.array(ys))**2):.3f}")
    FIT = (m, d, fb)

# leave-one-out for honesty
loo = []
for k in range(len(H.TIES)):
    keep = [t for j, t in enumerate(H.TIES) if j != k]
    L = []
    for t in keep:
        s1, s2 = gdpg(t['k1r']), gdpg(t['k2r'])
        for i, (g1, g2) in enumerate(t['legs']):
            L.append((s1, s2, i == 1, g1, g2, 1.0 + (1/3 if (i == 1 and t.get('et2')) else 0)))
    def nll2(p):
        s = 0
        for s1, s2, k1home, g1, g2, f in L:
            z = (0.48 * (s1 - s2) + p[1]) / 2
            l1 = f * math.exp(p[0] + (HOME/2 if k1home else -HOME/2) + z); l2 = f * math.exp(p[0] + (-HOME/2 if k1home else HOME/2) - z)
            s -= g1*math.log(l1)-l1+g2*math.log(l2)-l2
        return s
    mm, dd = minimize(nll2, [0.2, 0]).x
    t = H.TIES[k]; loo.append((tie_prob(gdpg(t['k1r']), gdpg(t['k2r']), mm, dd, 0.48), t['winner'] == 'K2'))
lp = np.array(loo)
print(f"LOO Brier {np.mean((lp[:,0]-lp[:,1])**2):.3f}; LOO base-rate Brier {np.mean([( (sum(y for _,y in loo)-y)/15 - y)**2 for _,y in loo]):.3f}")

