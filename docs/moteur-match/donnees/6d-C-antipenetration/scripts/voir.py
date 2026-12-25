import json,gzip,sys
s,g,t,lo,hi=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],float(sys.argv[5]),float(sys.argv[6])
for v in sys.argv[1].split(','):
    x=next(q for q in json.load(gzip.open(f'gr_{v}_{s}.json.gz'))[t] if q['gid']==g); print('##',v,x['move'],'contacts',[c['t'] for c in x['cs']],'fin',x['end'])
    for r in x['rows']:
        if lo<=r['t']<=hi:
            k=r.get('ik') or {}; print(f"{r['t']:.4f} w{k.get('w',0) or 0:.2f} dtc {k.get('dtc')} L{k.get('leg')} {'S' if k.get('sync') else 't' if k.get('tie') else 'r' if k.get('rel') else ' '} sm{int(r['sm'])} d1 {r['d1']} d2 {r['d2']} j {r['j']}",[(a['leg'],a.get('fb'),a.get('r'),a.get('apres'),a.get('rMin'),a.get('off')) for a in r.get('ap',[]) if 'rest' not in a])
