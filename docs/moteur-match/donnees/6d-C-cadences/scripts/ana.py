# analyse de la grille : python3 ana.py [passe] ; toutes les distances en cm, sauts en m
import json,gzip,sys,os
H=os.path.dirname(os.path.abspath(__file__)); P=sys.argv[1] if len(sys.argv)>1 else '1'
D={s:json.load(gzip.open(f'{H}/gr{P}_{s}.json.gz')) for s in (21,22,24)}
CF=[(30,k) for k in range(8)]+[(60,k) for k in range(4)]+[(120,k) for k in range(2)]
def g(s,gid,v,fr,k): return next(x for x in D[s][f'{v}_{fr}_{k}'] if x['gid']==gid)
def at(G,t,tol=.0012): return next((r for r in G['rows'] if abs(r['t']-t)<tol),None)
def agg():
    print('| cadence | phases | contacts ≤3 cm (img du contact) A→N | sauts phase contact ≥0,5·60/ips A→N | sauts ≥0,25 m contact A→N | pénétrations >3 cm (img) A→N | pénétr. max A→N |')
    for fr in (30,60,120):
        ks=[k for f,k in CF if f==fr]; o=[]
        for v in ('ancien','nouveau'):
            le=nj=n25=pen=0; pm=0; pj=set()
            for s in D:
                for k in ks:
                    for x in D[s][f'{v}_{fr}_{k}']:
                        for c in x['cs']:
                            R=[r for r in x['rows'] if abs(r['t']-c['t'])<=.5/fr+1e-4]
                            if R and min(min(r['d2']) for r in R)<=.03: le+=1
                        for r in x['rows']:
                            nc=any(abs(r['t']-c['t'])<=.13 for c in x['cs']); m=max(r['j'])
                            if nc and m>30/fr: nj+=1
                            if nc and m>.25: n25+=1
                            q=min(r['d2']); pm=min(pm,q)
                            if q<-.03: pen+=1; pj.add((s,x['gid'],k,r['t'],q))
            o.append((le/len(ks),nj/len(ks),n25/len(ks),pen,pm*100,sorted(pj)))
        a,b=o; print(f"| {fr} | {len(ks)} | {a[0]:.1f} → {b[0]:.1f} | {a[1]:.1f} → {b[1]:.1f} | {a[2]:.1f} → {b[2]:.1f} | {a[3]} → {b[3]} | {a[4]:.1f} → {b[4]:.1f} |"); print('   pén. ancien',a[5][:12]); print('   pén. nouveau',b[5][:12])
def nouveaux(fr,lim):
    # sauts nouveaux : amplitude absolue ≥ lim dans le nouveau, sans saut ≥ 98 % dans l'ancien à ±35 ms
    for s in D:
        for k in [k for f,k in CF if f==fr]:
            for x in D[s][f'nouveau_{fr}_{k}']:
                y=g(s,x['gid'],'ancien',fr,k)
                for r in x['rows']:
                    m=max(r['j'])
                    if m>=lim:
                        ne=max([max(q['j']) for q in y['rows'] if abs(q['t']-r['t'])<.035]+[0])
                        if m>ne*1.02:
                            i=r['j'].index(m); print(f"  {fr} ips phase {k} graine {s} geste {x['gid']} {x['move']} joueur {x['pid']} t={r['t']:.4f} jambe {i} (contact: {(r.get('ik') or {}).get('leg')}) saut {m:.3f} (avant IP {r['jb'][i]:.3f}) ancien max ±35ms {ne:.3f} ap={[(a.get('leg'),a.get('pass'),a.get('fb'),a.get('ok')) for a in r.get('ap',[]) if a.get('leg')==i and 'pass' in a]}")
def suivi(s,gid,leg,lo,hi,v='nouveau',cfs=None):
    for fr,k in cfs or CF:
        x=g(s,gid,v,fr,k); print(f'-- {v} {fr} ips phase {k}')
        for r in x['rows']:
            if lo<=r['t']<=hi:
                q=r.get('ik') or {}; print(f"  {r['t']:.4f} w {q.get('w',0) or 0:.2f}{'S' if q.get('sync') else 'r' if q.get('rel') else ' '} L{q.get('leg')} sm{int(r['sm'])} pied {r['d1'][leg]*100:6.1f}>{r['d2'][leg]*100:6.1f} j {r['j'][leg]:.3f} jIK {r['jb'][leg]:.3f} q1 {r['q1'][leg]} q2 {r['q2'][leg]} {[(a.get('pass'),a.get('need'),a.get('moved'),a.get('ok'),a.get('fb'),a.get('r'),a.get('rMin')) if 'pass' in a else ('reste',a['rest'],a['rMin']) for a in r.get('ap',[]) if a['leg']==leg]}")
