import json
from met import load
A,B=load('t0'),load('F4')
def rows(m,t0,t1): return [r for r in m['rows'] if t0-1e-3<=r['t']<=t1+1e-3]
# (graine,gid, contact k)
L=[((24,4357),0,'petit pont 2371/4357'),((24,7552),1,'feinte 2368/7552'),((24,7812),0,'jongle 2368/7812'),((24,7812),2,'jongle 2368/7812'),((24,7812),3,'jongle 2368/7812'),((24,4683),0,'feinte 2374/4683'),((24,4683),1,'feinte 2374/4683'),((24,4683),2,'feinte 2374/4683'),((22,6367),0,'talon 2373/6367')]
g={ (s,x['gid']):x for s in (21,22,24) for x in json.load(open(f'tr_t0_{s}.json')) }
def one(m,tc,cs,k):
    lo=tc-0.12; hi=tc+0.13
    if k: lo=max(lo,(cs[k-1]+tc)/2)
    if k+1<len(cs): hi=min(hi,(cs[k+1]+tc)/2)
    R=rows(m,lo,hi); mx=max(R,key=lambda r:max(r['j'])); n=[r for r in R if max(r['j'])>0.5]
    pre=max(max(r['j']) for r in R if r['t']<=tc+0.0084); post=max(max(r['j']) for r in R if r['t']>tc+0.0084)
    rel=[r for r in R if r['t']>tc-0.0084 and (r.get('ik') or {}).get('w',0)>0.01]
    ci=[r for r in R if (r.get('ik') or {}).get('sync')][0]
    return dict(max=round(max(mx['j']),3),t=mx['t'],dt=round((mx['t']-tc)*1000),n=len(n),dur=round(len(n)*16.7),pre=round(pre,3),post=round(post,3),relms=round((rel[-1]['t']-tc)*1000) if rel else 0,df=round(min(ci['df'])*100,2),w=(ci.get('ik') or {}).get('w'),q=ci['q1'][ci['ik']['leg']] if ci.get('ik') and ci['ik'].get('leg') is not None else None,reach=(ci.get('ik') or {}).get('reach'),e0=(ci.get('ik') or {}).get('hb'))
for key,k,n in L:
    cs=[c['t'] for c in g[key]['cs']]
    print(n,'#',k,'contact',cs[k]); print('   avant',one(A[key],cs[k],cs,k)); print('   après',one(B[key],cs[k],cs,k))
print('--- butée arrière : images w>0.05, hanche partie en arrière genou tendu, pied > 3 cm ---')
def stuck(m):
    o=[]
    for r in m['rows']:
        i=r.get('ik') or {}
        if i.get('leg') is None or i['w']<=0.05 or not i['st'] or not i['own']: continue
        q0,q=r['q0'][i['leg']],r['q1'][i['leg']]; w=i['w']; z=q0[2]+(q[2]-q0[2])/w; kn=q0[3]+(q[3]-q0[3])/w
        if kn>=-0.06 and z<q0[2]-0.1 and i['e1']>0.03: o.append((r['t'],round(z,2),round(i['e1'],2)))
    return o
for k in A:
    a,b=stuck(A[k]),stuck(B[k])
    if a or b:
        J=lambda m:[x for x in m['j'] if any(abs(x[0]-c['t'])<0.13 for c in g[k]['cs'])]
        print(k,A[k]['move'],A[k]['pid'],'images',len(a),'→',len(b),'| min hanche',min([x[1] for x in a],default=None),min([x[1] for x in b],default=None),'| saut max',max([x[1] for x in J(A[k])],default=0),'→',max([x[1] for x in J(B[k])],default=0),'| contacts',[c and round(c*100,1) for c in A[k]['c']],'→',[c and round(c*100,1) for c in B[k]['c']])
# déplacement du corps : position racine identique ; contact image : écart
mx=max(((sum((x-y)**2 for x,y in zip(r['R'],s['R'])))**.5,k) for k in A for r,s in zip(A[k]['rows'],B[k]['rows'])); print('écart max du corps',mx)
bx=max(sum(abs(x-y) for x,y in zip(r['C'],s['C'])) for k in A for r,s in zip(A[k]['rows'],B[k]['rows'])); print('écart max du ballon',bx)
v=0
for m in B.values():
    for r in m['rows']:
        i=r.get('ik') or {}
        if i.get('leg') is None or not i.get('st') or i['w']<=0: continue
        q=r['q2'][i['leg']]; lim=[(-.9,.9),None,(-1.6,1.9),(-2.4,0)]
        q0=r['q0'][i['leg']]
        for x,y,l in zip(q,q0,lim):
            if l and not(l[0]-1e-3<=x<=l[1]+1e-3) and (l[0]<=y<=l[1]): v+=1
print('limites dépassées par le calcul',v)
