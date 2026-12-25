# sondes indépendantes (matchs rejoués) : référence d7c5039 / correctif 8b66fb2
import json
S='/tmp/claude-0/s/899846484430/scratchpad/'; T=[0]*8
for s in (21,22,24):
    a,b=[{g['gid']:g for g in json.load(open(S+f))['skC'] if not g.get('cut')} for f in (f'y/sk/Prb{s}.json',f'f/nr/Prb{s}.json')]; c=set(a)&set(b)
    o=[]
    for D in (a,b): o+= [sum(1 for g in D.values() for x in g['cD'] if x and x['df']<=.03),sum(e['ph']=='contact' for g in D.values() for e in g['eps']),sum(e['ph']!='contact' for g in D.values() for e in g['eps']),sum(len(g['cD']) for g in D.values())]
    T=[x+y for x,y in zip(T,o)]
    print(s,'gestes',len(a),len(b),'absents',set(a)^set(b),'| réf : contacts<=3cm %d, sauts contact %d, autres %d (contacts %d) | correctif : %d, %d, %d (%d)'%tuple(o))
    for k in sorted(c):
        d=[(p and p['df'],q and q['df']) for p,q in zip(a[k]['cD'],b[k]['cD']) if (p and p['df'])!=(q and q['df'])]; e1,e2=[[(e['t'],e['ph']) for e in D[k]['eps']] for D in (a,b)]
        if e1!=e2 or any((x or 9)<=.03 != ((y or 9)<=.03) for x,y in d if x is not None and y is not None and (x<=.03)!=(y<=.03)): print('   ',k,a[k].get('move'),d,'sauts en moins',[e for e in e1 if e not in e2],'en plus',[e for e in e2 if e not in e1])
print('total',T)
