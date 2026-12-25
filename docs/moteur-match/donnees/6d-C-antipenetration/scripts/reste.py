import json,gzip,sys
v=sys.argv[1]; D={s:json.load(gzip.open(f'gr_{v}_{s}.json.gz')) for s in (21,22,24)}; A={s:json.load(gzip.open(f'gr_ancien_{s}.json.gz')) for s in (21,22,24)}
fb={}; n=0
for s in D:
    for t in D[s]:
        for x,y in zip(D[s][t],A[s][t]):
            for r,q in zip(x['rows'],y['rows']):
                near=any(abs(r['t']-c['t'])<=.13 for c in x['cs'])
                for a in r.get('ap',[]):
                    if 'apres' in a: n+=1; k=a.get('fb') or 'sortie'; fb[k]=fb.get(k,0)+1; bad=a['apres']<a['rMin']-.001; fb['reste>1mm']=fb.get('reste>1mm',0)+bad
                    if a.get('fb')=='genou' and t[:3] in('30_','60_','120'): print('repli',s,x['gid'],x['move'],t,r['t'],a)
                m=max(r['j'])
                if near and t.startswith('120') and m>.2: print('saut120',s,x['gid'],x['move'],t,r['t'],m,'ancien',max(q['j']),'jambe',r['j'].index(m),'IK',r['jb'][r['j'].index(m)],'touche',(r.get('ik') or {}).get('leg'),'dtc',(r.get('ik') or {}).get('dtc'),r.get('ap'))
print(n,fb)
