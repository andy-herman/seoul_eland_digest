"""Leg-2 refresh after Seoul E-Land 1-1 Gwangju FC (leg 1, Mokdong, 2026-12-09).

The aggregate is level, so the tie is now leg 2 alone, with extra time (30 min, rates
scaled by 1/3) and then penalties (50/50) if leg 2 is drawn. Base rates are the step5.py
leg-2 rates (Seoul 1.14, Gwangju 1.31 expected goals), which reproduce the 45% that step5
gave for "draw leg 1". The sensitivity rows shift the log-rate edge toward Gwangju by x
(half from each side) to show what a given adjustment for fatigue or leg-1 evidence costs.
Run: python3 step6.py (needs numpy, scipy).
"""
import math, numpy as np
from scipy.stats import poisson
G = np.arange(0, 11)
S0, G0 = 1.14, 1.31  # step5.py leg-2 rates (Seoul away, Gwangju home)

def leg2(x, et_bias=0.0):
    s, g = S0 * math.exp(-x / 2), G0 * math.exp(x / 2)
    p = np.outer(poisson.pmf(G, s), poisson.pmf(G, g))
    w, dr, l = np.tril(p, -1).sum(), np.trace(p), np.triu(p, 1).sum()
    se, ge = s / 3 * math.exp(-et_bias / 2), g / 3 * math.exp(et_bias / 2)
    pe = np.outer(poisson.pmf(G, se), poisson.pmf(G, ge))
    ew, ed, el = np.tril(pe, -1).sum(), np.trace(pe), np.triu(pe, 1).sum()
    top = sorted(((p[i, j], f"Gwangju {j}-{i} Seoul") for i in range(6) for j in range(6)), reverse=True)[:5]
    return dict(s=s, g=g, w=w, d=dr, l=l, etw=dr * ew, etl=dr * el, pens=dr * ed,
                through=w + dr * (ew + 0.5 * ed), top=top)

for x in (0.0, 0.1, 0.2, 0.3):
    r = leg2(x)
    print(f"shift {x:+.1f}: xG Seoul {r['s']:.2f} Gwangju {r['g']:.2f} | 90 min Seoul/draw/Gwangju "
          f"{r['w']*100:.0f}/{r['d']*100:.0f}/{r['l']*100:.0f} | ET Seoul {r['etw']*100:.1f} ET Gwangju {r['etl']*100:.1f} "
          f"pens {r['pens']*100:.1f} | Seoul through {r['through']*100:.1f}%")
r = leg2(0.0); print("base top scores:", [(s, round(q * 100, 1)) for q, s in r['top']])
r = leg2(0.2); print("shift 0.2 top scores:", [(s, round(q * 100, 1)) for q, s in r['top']])
r = leg2(0.2, et_bias=0.4); print(f"shift 0.2 plus fatigue-weighted ET (0.4): through {r['through']*100:.1f}%")
