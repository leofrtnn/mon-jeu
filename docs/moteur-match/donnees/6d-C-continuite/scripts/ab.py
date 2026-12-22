import json,sys
d=json.load(open(sys.argv[1])); print('relevés',len(d['ab']),'trous',d['gaps'],'erreurs',{x[k].get('err') for x in d['ab'] for k in x if x[k].get('err')})
def flat(o,p=''):
    if isinstance(o,dict):
        for k,v in o.items(): yield from flat(v,p+'.'+k)
    elif isinstance(o,list):
        for i,v in enumerate(o): yield from flat(v,p+f'[{i}]')
    else: yield p,o
F={}
for r in d['ab']:
    for f in ('c6','air','gk','tk','th','sk'):
        A,B,C=r['A'][f],r['B'][f],r['A2'][f]
        for i,a in enumerate(A):
            k=(f,a.get('kind') or f); e=F.setdefault(k,[0,0,0,[]]); e[0]+=1
            e[1]+=a!=C[i]
            if i>=len(B) or a!=B[i]:
                e[2]+=1; fa,fb=dict(flat(a)),dict(flat(B[i])); e[3].append((a.get('gid'),[(q,fa[q],fb.get(q)) for q in fa if fa[q]!=fb.get(q)][:4]))
for k,e in F.items(): print(k,'gestes',e[0],'| ancien/ancien différents',e[1],'| ancien/nouveau différents',e[2],e[3][:12])
