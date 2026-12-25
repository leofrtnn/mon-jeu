import json,sys
A,B=sys.argv[1:3]
REF={s:{x['gid'] for x in __import__('json').load(__import__('gzip').open(f'../z/gr1_{s}.json.gz'))['nouveau_60_0']} for s in (21,22,24)}
for kind in ('fin','scan'):
    D={}
    for v in (A,B):
        try: D[v]=[dict(x,s=s) for s in (21,22,24) for x in json.load(open(f'{kind}_{v}_{s}.json')) if x['gid'] in REF[s]]
        except FileNotFoundError: print(kind,v,'absent')
    for fr in sorted({x['fr'] for d in D.values() for x in d}):
        for v,d in D.items():
            X=[x for x in d if x['fr']==fr]; print(kind,fr,v,'essais',len(X),'| contact: sauts>seuil',sum(x['nC']>0 for x in X),'n>=.5',sum(x.get('n50',0) for x in X),'>=.25',sum(x['n25'] for x in X),'>=.1',sum(x.get('n10',0) for x in X),'max',max(x['j'] for x in X),'| hors: >seuil',sum(x['nH'] for x in X),'>=.5',sum(x.get('h50',0) for x in X),'>=.25',sum(x.get('h25',0) for x in X),'>=.1',sum(x.get('h10',0) for x in X),'| pen>3cm images',sum(p['d']<-.03 for x in X for p in x['pen']),'>1cm',sum(len(x['pen']) for x in X),'pire',round(min([p['d']*100 for x in X for p in x['pen']] or [0]),1),'| contacts<=3cm',sum(c<=.03 for x in X for c in x['c']),'/',sum(len(x['c']) for x in X),'| replis genou',sum(len(x['fb']) for x in X))
        if len(D)==2:
            K={(x['s'],x['gid'],x['k']):x for x in D[A] if x['fr']==fr}; w=[]; g=[]; lost=[]
            for y in D[B]:
                if y['fr']!=fr: continue
                x=K[(y['s'],y['gid'],y['k'])]
                if y['j']>x['j']+.03: w.append((round(y['j']-x['j'],3),y['j'],y['s'],y['gid'],y['move'],y['k'],y['jt']))
                if y['j']<x['j']-.03: g.append(round(x['j']-y['j'],3))
                for i,(a,b) in enumerate(zip(x['c'],y['c'])):
                    if (a<=.03)!=(b<=.03): lost.append((y['s'],y['gid'],i,y['k'],a,b))
            gs={}
            for q in w: gs.setdefault((q[2],q[3],q[4]),[]).append(q)
            print('   gestes dont le plus grand déplacement (contact) baisse de >3 cm :',len(g),'| augmente :',len(w),{k:(len(v),max(v)[:2]) for k,v in gs.items()}); print('   contacts <=3 cm qui changent :',len(lost),lost[:10])
            print('   essais > seuil :',{v:sorted({(x['s'],x['gid'],x['move']):sum(q['nC']>0 for q in D[v] if q['fr']==fr and q['gid']==x['gid'] and q['s']==x['s']) for x in D[v] if x['fr']==fr and x['nC']>0}.items()) for v in D})
