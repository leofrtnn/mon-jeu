import json,sys,collections
d=sys.argv[1]; fams=sys.argv[2:] or ['c6b','gk','tk','th']
out=[]
for f in fams:
  A=json.load(open(f'{d}/Cur_{f}_21.json')); B=json.load(open(f'{d}/Fix_{f}_21.json'))
  for key in A:
    a,b=A[key],B.get(key)
    if not isinstance(a,list) or not a: continue
    def idx(L):
      m={}; c=collections.Counter()
      for r in L:
        k=(r.get('gid'),r.get('kind'),r.get('part')); c[k]+=1; m[k+(c[k],)]=r
      return m
    ma,mb=idx(a),idx(b); com=[k for k in ma if k in mb]
    ndiff=0; ex=None
    for k in com:
      if json.dumps(ma[k],sort_keys=True)!=json.dumps(mb[k],sort_keys=True):
        ndiff+=1
        if ex is None:
          ex=(k,{x:(ma[k].get(x),mb[k].get(x)) for x in set(ma[k])|set(mb[k]) if ma[k].get(x)!=mb[k].get(x)})
    out.append(f'{f:4} {key:8} Cur {len(a):5} Fix {len(b):5} communs {len(com):5} différents {ndiff}'+(f'  ex {ex}' if ex else ''))
print('\n'.join(out))
