import json,sys,collections,statistics as st
d=sys.argv[1]
spec={'gk':('gkC',['minAll','dAtC','minD']),'tk':('tkC',['minD','minAtC']),'th':('thC',[])}
for f,(key,fields) in spec.items():
  A=json.load(open(f'{d}/Cur_{f}_21.json'))[key]; B=json.load(open(f'{d}/Fix_{f}_21.json'))[key]
  print(f'== {f} {key}: Cur {len(A)} Fix {len(B)}; champs', sorted(A[0].keys())[:30])
  for fl in fields:
    for nm,L in (('Cur',A),('Fix',B)):
      v=[r[fl] for r in L if isinstance(r.get(fl),(int,float))]
      if v: print(f'   {fl:7} {nm}: n {len(v)} médiane {st.median(v):.3f} >3cm {sum(x>0.03 for x in v)} <-3cm {sum(x<-0.03 for x in v)}')
  oc=lambda L: collections.Counter(str(r.get('outcome')) for r in L)
  print('   outcome Cur',dict(oc(A)),' Fix',dict(oc(B)))
