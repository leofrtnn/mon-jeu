import json,sys,os
H=os.path.dirname(os.path.abspath(__file__))
def load(tag):
    o={}
    for s in (21,22,24):
        f=f'{H}/tr_{tag}_{s}.json'
        if os.path.exists(f):
            for g in json.load(open(f)): o[(s,g['gid'])]=met(g)
    return o
def met(g):
    R=g['rows']; m={'move':g['move'],'pid':g['pid'],'j':[],'c':[],'cj':[],'fake':[],'pen':0,'butee':[],'rows':R,'viol':0,'sum':0}
    dt=R[1]['t']-R[0]['t'] if len(R)>1 else 1/60
    th=0.5*dt*60
    for r in R:
        mj=max(r['j']); 
        if mj>th: m['j'].append((r['t'],round(mj,3)))
        m['sum']+=max(0,mj-0.35*dt*60)
        d=min(r['df'])
        if d<-0.03: m['pen']+=1
        if 0<=r['t']<=g['end']+0.2 and d<0.02 and not any(abs(c-r['t'])<=0.05 for c in g['mine']): m['fake'].append(r['t'])
        k=r.get('ik') or {}
        if k.get('leg') is not None and k['w']>0.05 and k['st']:
            q=r['q1'][k['leg']]
            if q[2]<=-1.5*k['w'] and k['e1']>0.03: m['butee'].append((r['t'],q[2],k['e1']))
        for l in (0,1):
            for q in (r['q1'][l],r['q2'][l]):
                if not(-0.905<=q[0]<=0.905 and -1.605<=q[2]<=1.905 and -2.405<=q[3]<=0.005): m['viol']+=1; break
    for c in g['cs']:
        F=[r for r in R if abs(r['t']-c['t'])<=dt/2+1e-4]
        m['c'].append(min(min(r['df']) for r in F) if F else None)
        near=[r for r in R if abs(r['t']-c['t'])<=0.13]; m['cj'].append(max((max(r['j']),r['t']) for r in near) if near else None)
    return m
def agg(o):
    C=[c for m in o.values() for c in m['c'] if c is not None]
    return dict(g=len(o),n=len(C),le3=sum(c<=0.03 for c in C),j=sum(len(m['j']) for m in o.values()),jg=sum(bool(m['j']) for m in o.values()),jmax=max(x[1] for m in o.values() for x in m['j']+[(0,0)]),fake=sum(len(m['fake']) for m in o.values()),fg=sum(bool(m['fake']) for m in o.values()),pen=sum(m['pen'] for m in o.values()),butee=sum(len(m['butee']) for m in o.values()),bg=sum(bool(m['butee']) for m in o.values()),viol=sum(m['viol'] for m in o.values()),exc=round(sum(m['sum'] for m in o.values()),2))
if __name__=='__main__':
    a=load(sys.argv[1]); print(sys.argv[1],agg(a))
    for t in sys.argv[2:]:
        b=load(t); print(t,agg(b))
        if len(sys.argv)==3 or t==sys.argv[-1]:
            for k in a:
                if k not in b: continue
                A,B=a[k],b[k]; w=[]
                for i,(x,y) in enumerate(zip(A['c'],B['c'])):
                    if x is not None and y is not None and abs(x-y)>0.005: w.append(f"#{i} {x*100:.1f}→{y*100:.1f}cm")
                if A['j']!=B['j'] or w or len(A['fake'])!=len(B['fake']): print(k[0],k[1],A['move'],'| sauts',A['j'],'→',B['j'],'| faux',len(A['fake']),len(B['fake']),'| butée',len(A['butee']),len(B['butee']),'|',' '.join(w))
