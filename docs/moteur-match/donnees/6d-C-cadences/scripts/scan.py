import json
for s in (21,22,24):
    pass
O=[dict(e,s=s) for s in (21,22,24) for e in json.load(open(f'scan_{s}.json'))]
for v in ('ancien','nouveau'):
    for fr in (30,60):
        E=[e for e in O if e['v']==v and e['fr']==fr]; P=[(e,p) for e in E for p in e['pen'] if p['d']<-.03]
        print(v,fr,'ips | gestes-décalages',len(E),'| images',sum(e['n'] for e in E),'| images > 3 cm',len(P),'| gestes',len({(e['s'],e['gid']) for e,p in P}),'| max',round(min([p['d'] for e,p in P] or [0])*100,1),'| images 1-3 cm',sum(-.03<=p['d']<-.01 for e in E for p in e['pen']))
        G={}
        for e,p in P: G.setdefault((e['s'],e['gid'],e['move'],e['pid']),[]).append((e['k'],p['t'],round(p['d']*100,1),p['leg'],p['w'],p['dtc'],p['rel'],bool(p['ap'])))
        for k,l in G.items(): print('   ',k,len({x[0] for x in l}),'décalages :',l[:14])
        print('    sauts contact ≥ seuil (images max par geste-décalage)',sum(e['j']>30/fr for e in E),'≥0,25 m',sum(e['j']>=.25 for e in E))
