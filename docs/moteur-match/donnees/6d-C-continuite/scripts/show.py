import json,sys
tag,gid=sys.argv[1],int(sys.argv[2]); lo,hi=(float(x) for x in (sys.argv[3:5] or (-9,9)))
for s in (21,22,24):
    try: d=json.load(open(f'tr_{tag}_{s}.json'))
    except: continue
    for g in d:
        if g['gid']!=gid: continue
        print(s,gid,g['move'],'contacts',g['cs'],'fin',g['end'])
        for r in g['rows']:
            if not lo<=r['t']<=hi: continue
            k=r.get('ik') or {}; l=k.get('leg'); 
            print(f"{r['t']:6.3f} j {max(r['j']):5.2f} df {r['df'][0]:5.2f} {r['df'][1]:5.2f} w {k.get('w',0):5.2f} {'S' if k.get('sync') else ' '}{'F' if k.get('rf') else ' '} {str(k.get('reach'))[:7]:7} L{l} hb {k.get('hb',0) or 0:5.2f}", *( [ 'q0',[round(x,2) for x in r['q0'][l]],'q1',[round(x,2) for x in r['q1'][l]],'q2',[round(x,2) for x in r['q2'][l]]] if l is not None else []))
