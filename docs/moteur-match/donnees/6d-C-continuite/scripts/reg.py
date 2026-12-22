import sys
from met import load
for a,b in [x.split(':') for x in sys.argv[1:]]:
    A,B=load(a),load(b); print('==',a,b)
    for k in A:
        x,y=A[k],B[k]
        ja=dict(x['j'])
        # saut nouveau : > seuil dans B, et aucun saut >= 90% de B dans A a +-2 images
        for t,v in y['j']:
            near=[u for tt,u in x['j'] if abs(tt-t)<0.035]
            if not near or v>max(near)*1.02:
                r=[r for r in y['rows'] if r['t']==t][0]; ra=[r for r in x['rows'] if r['t']==t][0]; ik=r.get('ik') or {}
                print(' saut',k,x['move'],t,'avant',round(max(ra['j']),3),'->',v,'own' if ik.get('own') else 'autre', ik.get('w'),ik.get('reach'))
        for i,(c,d) in enumerate(zip(x['c'],y['c'])):
            if c is not None and d is not None and d>c+0.005: print(' contact',k,x['move'],'#',i,round(c*100,1),'->',round(d*100,1))
        if len(y['fake'])>len(x['fake']): print(' faux',k,x['fake'],y['fake'])
        if y['pen']>x['pen']: print(' pen',k,x['pen'],y['pen'])
