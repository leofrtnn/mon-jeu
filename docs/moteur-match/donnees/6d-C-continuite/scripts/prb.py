import json
for s in (21,22,24):
    L=lambda t:{g['gid']:g for g in json.load(open(f'sk/{t}{s}.json'))['skC'] if not g.get('cut')}
    a,b=L('Con'),L('Prb'); c=set(a)&set(b); d=[k for k in c if [x and x['df'] for x in a[k]['cD']]!=[x and x['df'] for x in b[k]['cD']] or [e['t'] for e in a[k]['eps']]!=[e['t'] for e in b[k]['eps']]]
    print(s,'labo',len(a),'sonde indépendante',len(b),'communs',len(c),'différents',d,'absents',set(a)^set(b),'sauts contact',sum(e['ph']=='contact' for g in b.values() for e in g['eps']))
