import math, numpy as np, json
from scipy.optimize import minimize
from scipy.stats import poisson
exec(open('analyse.py').read().split('# ---------- 2.')[0].split('print("== K1 2026')[0])  # load rows, teams, fit helpers
import history as H
G=np.arange(0,12)
# --- backtest half-life on K1 2026: rolling one-step-ahead from match 90 onwards, refit every 12 matches
def fit_upto(k, hl):
    sub=rows[:k]; now=sub[-1][0]
    w=np.array([0.5**((now-r[0])/hl) if hl else 1.0 for r in sub])
    def nll(th):
        att=np.append(th[:n-1],-th[:n-1].sum()); de=np.append(th[n-1:2*n-2],-th[n-1:2*n-2].sum()); mu,hm=th[-2],th[-1]
        lh=np.exp(mu+hm+att[[ix[r[1]] for r in sub]]+de[[ix[r[2]] for r in sub]]); la=np.exp(mu+att[[ix[r[2]] for r in sub]]+de[[ix[r[1]] for r in sub]])
        hg=np.array([r[3] for r in sub]); ag=np.array([r[4] for r in sub])
        return -(w*(hg*np.log(lh)-lh+ag*np.log(la)-la)).sum()+RIDGE*(th[:2*n-2]**2).sum()
    th=minimize(nll,np.zeros(2*n),method='L-BFGS-B').x
    return np.append(th[:n-1],-th[:n-1].sum()), np.append(th[n-1:2*n-2],-th[n-1:2*n-2].sum()), th[-2], th[-1]
rows.sort()
res={}
import sys
RIDGE=float(sys.argv[1])
for hl in (None,365,240,120,60,30):
    ll=0;cnt=0
    for k in range(90,len(rows),12):
        att,de,mu,hm=fit_upto(k,hl)
        for r in rows[k:k+12]:
            lh=math.exp(mu+hm+att[ix[r[1]]]+de[ix[r[2]]]); la=math.exp(mu+att[ix[r[2]]]+de[ix[r[1]]])
            m=np.outer(poisson.pmf(G,lh),poisson.pmf(G,la)); hw=np.tril(m,-1).sum(); dr=np.trace(m); aw=1-hw-dr
            o=hw if r[3]>r[4] else dr if r[3]==r[4] else aw; ll-=math.log(o); cnt+=1
    res[hl]=ll/cnt; print('half-life',hl,'one-step log loss',round(ll/cnt,4),'n',cnt)
