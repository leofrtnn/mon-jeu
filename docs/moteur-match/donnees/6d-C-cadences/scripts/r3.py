import sys; sys.argv=['x','1']
exec(open('ana.py').read())
print('## 6166 : jambe choisie, pénétration max du pied hors image de contact')
for v in ('ancien','nouveau'):
    for tag in [f'{f}_{k}' for f,k in CF]+['240_0','480_0','960_0','arch_30_0','arch_30_0.5','arch_60_0','arch_60_0.5','arch_120_0']:
        x=next(q for q in D[21][f'{v}_{tag}'] if q['gid']==6166); R=[r for r in x['rows'] if -.05<r['t']<.4]
        m=min(R,key=lambda r:min(r['d2'])); first=next((r for r in x['rows'] if (r.get('ik') or {}).get('own')),None)
        print(v,tag,'1re image',first and first['t'],'jambe',first and first['ik']['leg'],'| min',round(min(m['d2'])*100,2),'cm à',m['t'],'w',(m.get('ik') or {}).get('w'),'IP',m.get('ap'))
print('## limite continue : plus grand saut par image selon le pas (jambe, fenêtre)')
for s,gid,leg,lo,hi in ((21,6745,0,.21,.31),(21,6750,1,.55,.60),(24,382,1,.15,.215),(24,5221,0,.50,.70)):
    for v in ('ancien','nouveau'):
        o=[]
        for tag in ['30_*','60_*','120_*','240_0','480_0','960_0']:
            T=[tag] if '*' not in tag else [f'{f}_{k}' for f,k in CF if tag==f'{f}_*']; b=[]
            for t in T:
                x=next(q for q in D[s][f'{v}_{t}'] if q['gid']==gid); r=max((r for r in x['rows'] if lo<=r['t']<=hi),key=lambda r:r['j'][leg]); b.append((r['j'][leg],r['t']))
            o.append(f"{tag} {min(b)[0]:.3f}-{max(b)[0]:.3f} @{max(b)[1]:.4f}")
        print(gid,v,' | '.join(o))
