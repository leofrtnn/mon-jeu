import json,gzip
T={}
for s in (21,22,24):
    D=json.load(gzip.open(f'fin_{s}.json.gz'))
    for v in D:
        for x in D[v]:
            for a,r in zip(x['rows'],x['rows'][1:]):
                m=max(r['j'])
                if m>=.10: T.setdefault(v,[]).append((s,x['gid'],x['move'],r['t'],round(m,3),r['j'].index(m),any(abs(r['t']-c['t'])<=.13 for c in x['cs']),round(r['jb'][r['j'].index(m)],3),(r.get('ik') or {}).get('leg')))
for L in (.10,.25,.5):
    for v in T: print('≥',L,v,'contact',sum(e[6] and e[4]>=L for e in T[v]),'sur',len({e[:2] for e in T[v] if e[6] and e[4]>=L}),'gestes | autres phases',sum((not e[6]) and e[4]>=L for e in T[v]))
key=lambda e:(e[0],e[1])
A=[e for e in T['ancien'] if e[6]]; N=[e for e in T['nouveau'] if e[6]]
print('NOUVEAUX ou aggravés (contact)'); 
for e in N:
    o=[a[4] for a in A if key(a)==key(e) and abs(a[3]-e[3])<.02]
    if not o or e[4]>max(o)*1.1: print('  ',e,'ancien',max(o) if o else '<0,10')
print('DISPARUS'); 
for a in A:
    if not [e for e in N if key(a)==key(e) and abs(a[3]-e[3])<.02]: print('  ',a)
