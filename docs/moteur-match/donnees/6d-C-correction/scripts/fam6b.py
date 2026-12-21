import json,sys,collections,statistics as st
a_f,b_f=sys.argv[1],sys.argv[2]
A=json.load(open(a_f)); B=json.load(open(b_f))
def fam(k,key):
  if key=='airC': return 'tête' if ('tête' in (k or '')) else 'contrôle aérien'
  if k in ('touche de conduite','passe','contrôle'): return k
  if k and ('subi' in k): return 'subi'
  return 'frappe, passe levée, centre, dégagement, remise en jeu' if k in ('frappe','passe levée','centre','dégagement','remise en jeu au pied','remise en jeu') else 'autre:'+str(k)
rows=collections.defaultdict(lambda: collections.defaultdict(list))
for key in ('contrat','airC'):
  def idx(L):
    m={};c=collections.Counter()
    for r in L:
      k=(r.get('gid'),r.get('kind'),r.get('part'));c[k]+=1;m[k+(c[k],)]=r
    return m
  ma,mb=idx(A[key]),idx(B[key])
  for k in ma:
    if k in mb: rows[fam(k[1],key)]['p'].append((ma[k]['dAtC'],mb[k]['dAtC']))
print('| Famille | Communs | Identiques | Écart > 5 mm (vers le ballon / s\'éloignant) | Pénétration > 3 cm (A / B) | Médiane au contact | ≤ 3 cm |')
print('|---|---|---|---|---|---|---|')
for f,v in sorted(rows.items(), key=lambda x:-len(x[1]['p'])):
  p=[x for x in v['p'] if x[0] is not None and x[1] is not None]; n=len(p)
  ide=sum(1 for a,b in p if a==b); big=[(a,b) for a,b in p if abs(a-b)>0.005]
  tw=sum(1 for a,b in big if abs(b)<abs(a)); aw=len(big)-tw
  pa=sum(1 for a,b in p if a<-0.03); pb=sum(1 for a,b in p if b<-0.03)
  ma=st.median(a for a,b in p); mb=st.median(b for a,b in p)
  ca=100*sum(1 for a,b in p if a<=0.03)/n; cb=100*sum(1 for a,b in p if b<=0.03)/n
  print(f'| {f} | {n} | {ide} | {len(big)} ({tw} / {aw}) | {pa} / {pb} | {ma*100:.1f} / {mb*100:.1f} cm | {ca:.1f} / {cb:.1f} % |'.replace('.',','))
