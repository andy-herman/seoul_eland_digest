"""Refresh of the Gwangju tie estimate after the K2 playoff final (2026-12-05).

Changes from step3.py: Gwangju's final K1 match (Anyang 1-0 Gwangju, 12-05) is in the
results file, and the output adds leg-by-leg probabilities. Seoul's strength stays the
regular-season GD/game (+0.66), because every historical tie in history.py is rated on
regular-season records; adding playoff matches for Seoul alone would break that
calibration. A sensitivity row shows what including them would do.
Run: python3 step5.py (needs numpy, scipy).
"""
import math, numpy as np
from scipy.optimize import minimize, brentq
from scipy.stats import poisson
src3 = open('step3.py').read()
exec(src3[:src3.index('# ---- tie probabilities ----')].replace('for pr in (0.0, 4.0, 8.0):', 'for pr in ():'))

FB = 0.48
m, d = minimize(lambda p: leg_nll(p, FB), [0.2, 0.0]).x
typ = (np.mean([gdpg(t['k1r']) for t in H.TIES]), np.mean([gdpg(t['k2r']) for t in H.TIES]))
base = tie_prob(typ[0], typ[1], m, d, FB)
SEOUL = (60 - 39) / 32
SEOUL_PO = (60 - 39 + 1 - 1 + 0 - 2) / 34

def recentred(s1, s2, b=FB):
    mm, dd = minimize(lambda p: leg_nll(p, b), [0.2, 0.0]).x
    return 7 / 16 + tie_prob(s1, s2, mm, dd, b) - tie_prob(typ[0], typ[1], mm, dd, b)

pre, post, gf, ga = fit_cp(gw_post_ridge=4.0)
print(f"Gwangju change-point (ridge 4): pre-July {pre:+.2f}, post-July {post:+.2f} GD/game (exp GF {gf:.2f}, GA {ga:.2f})")
postg = [r for r in rows if r[0] >= CUT and 'GWA' in (r[1], r[2])]
g_f = sum(r[3] if r[1] == 'GWA' else r[4] for r in postg); g_a = sum(r[4] if r[1] == 'GWA' else r[3] for r in postg)
print(f"raw post-July: {len(postg)} games, {g_f}-{g_a}")

print("\nSeoul tie win % (recentred on 7/16):")
for lab, s1 in (('post-July cp', post), ('typical K1 tie side', typ[0]), ('full-season pre value', pre)):
    row = '  '.join(f"b{b}:{recentred(s1, SEOUL, b)*100:4.1f}" for b in (0.22, 0.3, 0.48, 0.7))
    print(f"  {lab:24s} s={s1:+.2f}: {row}")
print(f"  sensitivity, Seoul incl. playoffs s={SEOUL_PO:+.2f}: b0.48:{recentred(post, SEOUL_PO)*100:4.1f}")

# Leg-by-leg: find the extra log-rate edge that reproduces the recentred tie chance, then read off legs.
target = recentred(post, SEOUL)
def tp_shift(x):
    return tie_prob(post, SEOUL, m, d + x, FB) - target
x = brentq(tp_shift, -2, 2)
z = (FB * (post - SEOUL) + d + x) / 2
# leg 1 at Mokdong (K2 home): Seoul rate, Gwangju rate
s1h, g1a = math.exp(m + HOME / 2 - z), math.exp(m - HOME / 2 + z)
s2a, g2h = math.exp(m - HOME / 2 - z), math.exp(m + HOME / 2 + z)
def leg(ls, lg):
    p = np.outer(poisson.pmf(G, ls), poisson.pmf(G, lg))
    w = np.tril(p, -1).sum(); dr = np.trace(p); l = np.triu(p, 1).sum()
    top = sorted(((p[i, j], f"{i}-{j}") for i in range(6) for j in range(6)), reverse=True)[:4]
    return w, dr, l, top, p
w1, d1_, l1, top1, P1 = leg(s1h, g1a); w2, d2_, l2, top2, P2 = leg(s2a, g2h)
print(f"\nTarget tie chance {target*100:.1f}%")
print(f"Leg 1 (Mokdong) xG Seoul {s1h:.2f} Gwangju {g1a:.2f}: Seoul W/D/L {w1*100:.0f}/{d1_*100:.0f}/{l1*100:.0f}  top {[(s, round(q*100,1)) for q, s in top1]}")
print(f"Leg 2 (Gwangju) xG Seoul {s2a:.2f} Gwangju {g2h:.2f}: Seoul W/D/L {w2*100:.0f}/{d2_*100:.0f}/{l2*100:.0f}  top {[(s, round(q*100,1)) for q, s in top2]}")
# aggregate distribution
D1 = {}; D2 = {}
for i in G:
    for j in G:
        D1[i - j] = D1.get(i - j, 0) + P1[i, j]; D2[i - j] = D2.get(i - j, 0) + P2[i, j]
win90 = sum(a * b for k, a in D1.items() for kk, b in D2.items() if k + kk > 0)
lev = sum(a * b for k, a in D1.items() for kk, b in D2.items() if k + kk == 0)
pe = np.outer(poisson.pmf(G, s2a / 3), poisson.pmf(G, g2h / 3))
etw = np.tril(pe, -1).sum(); etd = np.trace(pe)
print(f"Seoul through in 180 min {win90*100:.1f}%, level after 180 {lev*100:.1f}%, of which ET win {lev*etw*100:.1f}%, pens {lev*etd*100:.1f}%")
# conditional on leg-1 result
for lab, cond in (('Seoul win leg 1', lambda k: k > 0), ('draw leg 1', lambda k: k == 0), ('Seoul lose leg 1', lambda k: k < 0)):
    num = 0; den = 0
    for k, a in D1.items():
        if not cond(k): continue
        den += a
        for kk, b in D2.items():
            if k + kk > 0: num += a * b
            elif k + kk == 0: num += a * b * (etw + 0.5 * etd)
    print(f"  P(Seoul through | {lab}) = {num/den*100:.0f}%")
