import sys; sys.argv=['x','1']; exec(open('ana.py').read())
def A(s,gid,v,tag): return next(q for q in D[s][f'{v}_arch_{tag}'] if q['gid']==gid)
for s,gid,leg,lo,hi in ((21,6745,0,.215,.285),(21,6750,1,.55,.592),(24,382,1,.165,.205)):
    x=A(s,gid,'nouveau','120_0'); print('###',s,gid,x['move'],'joueur',x['pid'],'t0',x['t0'],'contacts',[c['t'] for c in x['cs']])
    for v in ('ancien','nouveau'):
        for tag in ('30_0','30_0.5','60_0','60_0.5','120_0'):
            for r in A(s,gid,v,tag)['rows']:
                if lo<=r['t']<=hi: k=r.get('ik') or {}; print(f"{v[:3]} {tag:6} {r['t']:.4f} w{k.get('w',0) or 0:.2f} dtc {k.get('dtc')} sm{int(r['sm'])} pied {r['d1'][leg]*100:.1f}>{r['d2'][leg]*100:.1f} j {r['j'][leg]:.3f} (IK {r['jb'][leg]:.3f}) q1 {r['q1'][leg]} q2 {r['q2'][leg]} {[(a['pass'],a['need'],a['moved'],a['fb'],a['r'],a['rMin']) for a in r.get('ap',[]) if a['leg']==leg and 'pass' in a]}")
print('7552 à 30, 807 et 7089 à 60, ancien contre nouveau')
O=[dict(e,s=s) for s in (21,22,24) for e in json.load(open(f'scan_{s}.json'))]
for gid,fr in ((7552,30),(807,60),(7089,60)):
    for v in ('ancien','nouveau'): print(gid,fr,v,[round(e['j'],2) for e in O if e['gid']==gid and e['fr']==fr and e['v']==v])
print('5221 image du contact et suivantes'); 
for f,k in CF:
    o=[]
    for v in ('ancien','nouveau'):
        R=g(24,5221,v,f,k)['rows']; i=next(i for i,r in enumerate(R) if (r.get('ik') or {}).get('sync')); W=[r for r in R if .45<r['t']<.72]
        o.append(f"{v}: contact {R[i]['t']*1000-583.3:+.1f} ms {R[i]['d2'][0]*100:.1f} | suivante {R[i+1]['d2'][0]*100:.1f} | max saut {max(r['j'][0] for r in W):.2f}")
    print(f,k,' || '.join(o))
