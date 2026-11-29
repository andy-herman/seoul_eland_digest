import math, numpy as np
from scipy.optimize import minimize
exec(open('analyse.py').read().split('# ---------- 2.')[0].split('print("== K1 2026')[0])
src=open('analyse.py').read()
exec(src[src.index('legs = []'):src.index('# in-sample check')])
import history as H
# change-point: Gwangju gets separate att/def before and after 1 July (registration ban lifted 9 July, first match after break 5 July)
CUT=7*30.4+1
def fit_cp(ridge=8.0, gw_post_ridge=8.0):
    teams2=teams+['GWA_POST']; n2=len(teams2); ix2={t:i for i,t in enumerate(teams2)}
    def key(t,d): return 'GWA_POST' if (t=='GWA' and d>=CUT) else t
    H_=[ix2[key(r[1],r[0])] for r in rows]; A_=[ix2[key(r[2],r[0])] for r in rows]
    hg=np.array([r[3] for r in rows]); ag=np.array([r[4] for r in rows])
    def nll(th):
        att=th[:n2]; de=th[n2:2*n2]; mu,hm=th[-2],th[-1]
        lh=np.exp(mu+hm+att[H_]+de[A_]); la=np.exp(mu+att[A_]+de[H_])
        pen=ridge*((att[:-1]**2).sum()+(de[:-1]**2).sum()) + gw_post_ridge*((att[-1]-att[ix2['GWA']])**2+(de[-1]-de[ix2['GWA']])**2)
        sumc=1e3*(att[:-1].sum()**2+de[:-1].sum()**2)
        return -(hg*np.log(lh)-lh+ag*np.log(la)-la).sum()+pen+sumc
    th=minimize(nll,np.zeros(2*n2+2),method='L-BFGS-B').x
    att=th[:n2]; de=th[n2:2*n2]; mu,hm=th[-2],th[-1]; base=math.exp(mu+hm/2)
    g=lambda t: base*(math.exp(att[ix2[t]])-math.exp(de[ix2[t]]))
    return g('GWA'), g('GWA_POST'), base*math.exp(att[ix2['GWA_POST']]), base*math.exp(de[ix2['GWA_POST']])
for pr in (0.0, 4.0, 8.0):
    pre,post,gf,ga=fit_cp(gw_post_ridge=pr)
    print(f"change-point (tie-to-pre ridge {pr}): GWA pre-July {pre:+.2f}, post-July {post:+.2f} GD/game (exp GF {gf:.2f}, GA {ga:.2f})")
# raw post-July record
post=[r for r in rows if r[0]>=CUT and 'GWA' in (r[1],r[2])]
gf=sum(r[3] if r[1]=='GWA' else r[4] for r in post); ga=sum(r[4] if r[1]=='GWA' else r[3] for r in post)
w=sum((r[3]>r[4])==(r[1]=='GWA') and r[3]!=r[4] for r in post); d=sum(r[3]==r[4] for r in post)
print(f"raw post-July: {len(post)} games {w}-{d}-{len(post)-w-d}, {gf}-{ga}, GD/game {(gf-ga)/len(post):+.2f}")

# ---- tie probabilities ----
typical=(np.mean([gdpg(t['k1r']) for t in H.TIES]), np.mean([gdpg(t['k2r']) for t in H.TIES]))
SEOUL=(60-39)/32
print(f"\nSeoul s=+{SEOUL:.2f}; typical K1 s={typical[0]:+.2f}, typical K2 s={typical[1]:+.2f}")
fits={}
for fb in (0.22,0.3,0.48,0.7):
    m,d=minimize(lambda p: leg_nll(p,fb),[0.2,0.0]).x; fits[fb]=(m,d)
print("rows: Gwangju rating used; cols: b (how much league-table strength matters inside a tie). Values: Seoul win %, recentred so a typical tie = 43.75%")
cases=[('season raw -0.95',-0.95),('season opp-adj -0.84',-0.84),('post-July cp, light shrink',None),('HL120 -0.47',-0.47),('typical K1 opp -0.38',typical[0])]
pre,post_cp,_,_=fit_cp(gw_post_ridge=4.0)
for name,s1 in cases:
    if s1 is None: s1=post_cp
    out=[]
    for fb,(m,d) in fits.items():
        base=tie_prob(typical[0],typical[1],m,d,fb)
        out.append(7/16+tie_prob(s1,SEOUL,m,d,fb)-base)
    print(f"  {name:30s} (s={s1:+.2f}): "+'  '.join(f'b{fb}:{p*100:4.1f}' for fb,p in zip(fits,out)))
