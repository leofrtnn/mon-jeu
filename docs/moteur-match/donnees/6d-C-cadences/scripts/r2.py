import sys; sys.argv=['x','1']
exec(open('ana.py').read())
print('## images au-dessus du seuil (0,5 m x 60/ips) en phase contact, nouveau')
for fr,k in CF:
    if fr==30: continue
    for s in D:
        for x in D[s][f'nouveau_{fr}_{k}']:
            y=g(s,x['gid'],'ancien',fr,k)
            for r in x['rows']:
                m=max(r['j'])
                if m>30/fr and any(abs(r['t']-c['t'])<=.13 for c in x['cs']):
                    print(fr,k,s,x['gid'],x['move'],x['pid'],round(r['t'],4),'saut',m,'ancien même image',max(at(y,r['t'])['j']),'jambe',r['j'].index(m),'contact',(r.get('ik') or {}).get('leg'),'avant IP',r['jb'][r['j'].index(m)],'contacts',[c['t'] for c in x['cs']])
print('## crochet 1269'); x=g(24,1269,'nouveau',30,6); print(x['pid'],x['t0'],x['end'],x['cs'],x['mine'])
for v in ('ancien','nouveau'): suivi(24,1269,1,.39,.53,v,[(30,k) for k in range(8)]+[(60,k) for k in range(4)]+[(120,0)])
