# python3 cmp.py <ancien> <nouveau> [detail]
import json,gzip,sys,os
A,B=sys.argv[1:3]; det=len(sys.argv)>3; L=lambda v:{s:json.load(gzip.open(f'gr_{v}_{s}.json.gz')) for s in (21,22,24)}
DA,DB=L(A),L(B)
REF={s:{x['gid'] for x in json.load(gzip.open(f'../z/gr1_{s}.json.gz'))['nouveau_60_0']} for s in DA}
if 'tous' not in sys.argv:
    for D in (DA,DB):
        for s in D:
            for t in D[s]: D[s][t]=[x for x in D[s][t] if x['gid'] in REF[s]]   # les 94 gestes de référence
lim=[(-.9,.9),(-1.6,1.9),(-2.4,0)]
near=lambda x,t,w=.13:any(abs(t-c['t'])<=w for c in x['cs'])
def cad(tag): return int(tag.replace('arch_','').split('_')[0])
def stats(D,tags):
    o=dict(le3=0,sautC=0,sautH=0,s25=0,pen=0,pmin=0,p1=0,faux=0,lim=0,dq=0)
    for s in D:
        for t in tags:
            fr=cad(t)
            for x in D[s][t]:
                for c in x['cs']:
                    R=[r for r in x['rows'] if abs(r['t']-c['t'])<=.5/fr+1e-4]; o['le3']+=bool(R) and min(min(r['d2']) for r in R)<=.03
                pv=None
                for r in x['rows']:
                    m=max(r['j']); n=near(x,r['t']); o['sautC']+=n and m>30/fr; o['sautH']+=(not n) and m>30/fr; o['s25']+=n and m>.25
                    q=min(r['d2']); o['pen']+=q<-.03; o['p1']+=-.03<=q<-.01; o['pmin']=min(o['pmin'],q*100)
                    o['faux']+=0<=r['t']<=x['end']+.2 and q<.02 and not any(abs(c-r['t'])<=.05 for c in x['mine'])
                    o['lim']+=any(not(lim[k][0]-.005<=r['q2'][l][k]<=lim[k][1]+.005) and r['q2'][l]!=r['q1'][l] for l in (0,1) for k in (0,1,2))
                    if pv and n: o['dq']+=max(abs(a-b) for l in (0,1) for a,b in zip(r['q2'][l],pv['q2'][l]))>90/fr*.5
                    pv=r
    n=len(tags); return {k:(round(v/n,1) if k not in('pmin',) else round(v,1)) for k,v in o.items()}
for fr in (30,60,120):
    tags=[t for t in DA[21] if cad(t)==fr and not t.startswith('arch') and t in DB[21]]
    print(fr,'ips',len(tags),'décalages'); print('   ',A,stats(DA,tags)); print('   ',B,stats(DB,tags))
# image du contact : distance identique ?
mx=0;ch=[]; hors=0; corps=0
for s in DA:
    for t in DA[s]:
        if t not in DB[s]: continue
        for x,y in zip(DA[s][t],DB[s][t]):
            for a,b in zip(x['rows'],y['rows']):
                k=a.get('ik') or {}
                if k.get('sync') and k.get('own') and k.get('leg') is not None:
                    d=b['d2'][k['leg']]-a['d2'][k['leg']]
                    if abs(d)>.001: ch.append((round(d*100,1),s,x['gid'],t,a['t'],round(a['d2'][k['leg']]*100,1)))
                if not near(x,a['t']) and a['q2']!=b['q2']: hors+=1
print('images du contact modifiées (>1 mm):',len(ch),sorted(ch,key=lambda c:-abs(c[0]))[:8]); print('images hors contact dont la pose change:',hors)
# pertes de contact et sauts nouveaux
W=[];P=[]
for s in DA:
    for t in DA[s]:
        if t not in DB[s]: continue
        fr=cad(t)
        for x,y in zip(DA[s][t],DB[s][t]):
            for i,c in enumerate(x['cs']):
                f=lambda z:min([min(r['d2']) for r in z['rows'] if abs(r['t']-c['t'])<=.5/fr+1e-4] or [9]); a,b=f(x),f(y)
                if (a<=.03)!=(b<=.03): P.append((s,x['gid'],i,t,round(a*100,1),round(b*100,1)))
            for r in y['rows']:
                m=max(r['j'])
                if m<(.12 if fr>=60 else .4): continue
                o=max([max(q['j']) for q in x['rows'] if abs(q['t']-r['t'])<.035]+[0])
                if m>o+.03: W.append((round(m,3),round(o,3),s,x['gid'],x['move'],t,r['t'],'C' if near(x,r['t']) else 'H',r['j'].index(m),round(r['jb'][r['j'].index(m)],3)))
print('contacts ≤3 cm changés:',P[:20]); print('sauts nouveaux/aggravés de >3 cm (nouveau, ancien ±35ms):',len(W)); 
for w in sorted(W,reverse=True)[:40 if det else 12]: print('   ',w)
# six cas
print('— six cas : max par image (jambe quelconque, phase contact) et pénétration')
for s,g in ((24,1269),(22,2555),(24,7552),(21,6745),(21,6750),(24,382),(21,6166)):
    for fr in (30,60,120,240,480,960):
        o=[]
        for D in (DA,DB):
            v=[];p=[]
            for t in D[s]:
                if cad(t)!=fr: continue
                x=next((q for q in D[s][t] if q['gid']==g),None)
                if x: v+=[max(max(r['j']) for r in x['rows'] if near(x,r['t']))]; p+=[min(min(r['d2']) for r in x['rows'])*100]
            o.append(f"{min(v):.2f}-{max(v):.2f} m, min {min(p):.1f} cm" if v else '')
        print(g,fr,' → '.join(o))
