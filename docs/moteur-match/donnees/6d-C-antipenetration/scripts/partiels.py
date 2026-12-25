import json,gzip
for s,g,i in ((24,578,2),(24,4911,0),(24,5221,0),(24,5778,1),(22,5221,0),(21,5221,0)):
    for v in ('ancien','nouveau8'):
        x=next((q for q in json.load(gzip.open(f'gr_{v}_{s}.json.gz'))['arch_60_0'] if q['gid']==g),None)
        if x and i<len(x['cs']): c=x['cs'][i]; print(s,g,i,v,x['move'],round(min(min(r['d2']) for r in x['rows'] if abs(r['t']-c['t'])<=1/120+1e-4)*100,1),'cm')
