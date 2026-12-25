# tableau des six cas : pénétration, déplacement, continuité articulaire, contact, déplacement ajouté par la correction
import json,gzip,math
T=[]
for s in (24,22,21): T+= [dict(x,s=s) for x in json.load(gzip.open(f'cas_{s}.json.gz'))]
near=lambda x,t:any(abs(t-c['t'])<=.13 for c in x['cs'])
def m(X):
    o=dict(n=len(X)); P=[];J=[];Q=[];D=[];alt=0;C=[];S=0
    for x in X:
        pv=None;pa=None
        for r in x['rows']:
            if not near(x,r['t']): pv=None;pa=None; continue
            P.append(min(r['d2'])); J.append(max(r['j'])); S+=max(r['j'])>30/x['fr']
            a=[[b-c for b,c in zip(r['q2'][l],r['q1'][l])] for l in(0,1)]; D.append(max(math.dist(a[l],(0,0,0)) for l in(0,1)))
            if pv:
                Q.append(max(abs(b-c) for l in(0,1) for b,c in zip(a[l],pa[l])))   # variation de la seule correction, d'une image à l'autre (rad)
            pv=r;pa=a
        C+= [min([min(r['d2']) for r in x['rows'] if abs(r['t']-c['t'])<=.5/x['fr']+1e-4] or [9]) for c in x['cs']]
    return dict(essais=len(X),pire_pen_cm=round(min(P)*100,1),img_pen3=sum(p<-.03 for p in P),depl_max=round(max(J),2),sauts=S,corr_max_deg=round(math.degrees(max(D))),var_corr_max_deg=round(math.degrees(max(Q))),contacts=f"{sum(c<=.03 for c in C)}/{len(C)}")
print('| cas | ips | pire pénétration (cm) | images > 3 cm | déplacement max par image (m) | sauts > seuil | correction max (°) | variation max de la correction par image (°) | contacts ≤ 3 cm |\n|---|---|---|---|---|---|---|---|---|')
for g,n in ((1269,'crochet'),(2555,'crochet'),(7552,'feinte'),(6745,'passement'),(6750,'crochet'),(382,'petit pont'),(6166,'passement')):
    for fr in (30,60,120,480):
        a,b=[m([x for x in T if x['gid']==g and x['fr']==fr and x['v']==v]) for v in('d7c5039','8b66fb2')]
        print(f'| {n} {g} | {fr} |',' | '.join(f'{str(a[k]).replace(".",",")} → {str(b[k]).replace(".",",")}' for k in a if k!='essais'),'|')
