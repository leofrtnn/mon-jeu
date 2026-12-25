import json,gzip,sys
n=same=pose=0
for s in (21,22,24):
    A,B=[json.load(gzip.open(f'gr_{v}_{s}.json.gz')) for v in ('ancien',sys.argv[1])]; ref={x['gid'] for x in json.load(gzip.open(f'../z/gr1_{s}.json.gz'))['nouveau_60_0']}
    for x,y in zip(A['arch_60_0'],B['arch_60_0']):
        if x['gid'] not in ref: continue
        for a,b in zip(x['rows'],y['rows']):
            near=any(abs(a['t']-c['t'])<=.13 for c in x['cs'])
            if not near and max(max(a['j']),max(b['j']))>.5: n+=1; same+=a['j']==b['j'] and a['q2']==b['q2']
            if not near: pose+=a['q2']!=b['q2']
print('sauts >0,5 m hors contact (60 ips, réf.) :',n,'identiques',same,'| poses hors contact modifiées',pose)
