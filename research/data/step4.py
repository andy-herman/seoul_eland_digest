import math, numpy as np
from scipy.stats import poisson, binom
import history as H
G=np.arange(0,12)
def dc(lh,la,rho=-0.10,draw_boost=0.0):
    m=np.outer(poisson.pmf(G,lh),poisson.pmf(G,la))
    m[0,0]*=1-lh*la*rho; m[0,1]*=1+lh*rho; m[1,0]*=1+la*rho; m[1,1]*=1-rho
    d=np.trace(m); m[np.diag_indices_from(m)]*= (1+draw_boost); m/=m.sum(); return m
AVG=1.33; HA=1.10
def probs(hr,ar,db=0.2,shrink=0.5):
    # season rates shrunk halfway to the league mean (regression to the mean for a 36-40 game sample)
    f=lambda r:(1-shrink)+shrink*(r[4]/r[0])/AVG; g=lambda r:(1-shrink)+shrink*(r[5]/r[0])/AVG
    lh=AVG*f(hr)*g(ar)*math.sqrt(HA); la=AVG*f(ar)*g(hr)/math.sqrt(HA)
    m=dc(lh,la,draw_boost=db); return np.tril(m,-1).sum(), np.trace(m), np.triu(m,1).sum()
act=np.array([(hg>ag, hg==ag, hg<ag) for *_,hg,ag in H.K2PO],float)
print(f"K2 playoff matches 2014-2025: n={len(act)}  home wins {int(act[:,0].sum())}, draws {int(act[:,1].sum())}, away wins {int(act[:,2].sum())}; higher seed through {int(act[:,0].sum()+act[:,1].sum())}")
for shrink in (0.5,1.0):
  for db in (0.0,0.2,0.5,0.8):
    P=np.array([probs(h,a,db,shrink) for _,_,h,_,a,_,_ in H.K2PO])
    ll=-np.log((P*act).sum(1)).mean()
    print(f"shrink {shrink} draw_boost {db}: mean pred H/D/A {P.mean(0).round(3)}  through {P[:,0].mean()+P[:,1].mean():.3f}  logloss {ll:.3f}")
P=np.array([probs(h,a,0.2,0.5) for _,_,h,_,a,_,_ in H.K2PO])
pd=P[:,1].mean(); k=int(act[:,1].sum()); n=len(act)
print(f"P(>= {k} draws of {n} | model draw rate {pd:.3f}) = {1-binom.cdf(k-1,n,pd):.3f}")
# regular-season draw rate in K2 for comparison: from season records of these clubs
D=sum(r[2] for _,_,h,_,a,_,_ in H.K2PO for r in (h,a)); Pl=sum(r[0] for _,_,h,_,a,_,_ in H.K2PO for r in (h,a))
print(f"regular-season draw share of these same clubs: {D/Pl:.3f}")
print("\nPredictor's playoff xG with different knockout draw boosts (rho -0.10):")
import json
pl=json.load(open('/mnt/project-files/predictor-r34/run_in_predictor_after_r34.json'))['playoffs']['matches']
for mt in pl:
    lh,la=mt['xg']; row=[]
    for db in (0.2,0.5,0.8):
        m=dc(lh,la,draw_boost=db); h,d,a=np.tril(m,-1).sum(),np.trace(m),np.triu(m,1).sum(); row.append(f"db{db}: H{h:.3f} D{d:.3f} A{a:.3f} through {h+d:.3f}")
    print(f"  {mt['stage']:5s} {mt['home']} v {mt['away']} (published H{mt['home_win']:.3f} D{mt['draw']:.3f} through {mt['home_through']:.3f}; pairing p {mt['p_pairing']:.2f})\n     "+' | '.join(row))
