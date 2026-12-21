import json,sys
pairs=[('av','cc'),('fin','cc7')]
src={'av':{s:f'{sys.argv[1]}/x/cc/av{s}.json' for s in (21,22,24)},'fin':{s:f'{sys.argv[1]}/x/cc7/s{s}.json' for s in (21,22,24)}}
want=[(21,5785,1),(22,3584,4),(24,4683,1),(21,5785,0),(22,3584,3),(22,7069,0),(24,578,2),(24,4911,0),(24,5221,0),(24,5778,1)]
def get(tag,s,g,k):
  try: d=json.load(open(src[tag][s]))
  except Exception as e: return None
  for c in d['cases']:
    if c['gid']==g and c['k']==k: return c
for s,g,k in want:
  print(f'=== seed {s} {g}#{k}')
  for tag in ('av','fin'):
    c=get(tag,s,g,k)
    if not c: print(tag,'absent'); continue
    r=c['resume']; rows=c['rows']
    near=[x for x in rows if abs(x['dtC'])<=0.0251]
    jm=max([x['jump'] for x in rows]) if rows else None
    j3=[(x['dtC'],x['jump']) for x in rows if abs(x['dtC'])<=0.035]
    print(f" {tag:3} df {r['df']:+.4f} e1c {r['e1c']:+.4f} reach {r['reach']} w {r['w']} dtC {r['dtC']} tgtOff {r['tgtOff']} q1 {r['q1']} nIt {r['nIt']} hipBall {r['hipBallC']} legLen {r['legLen']} reachTrue {r['reachTrue']}")
    print(f"      rows: " + ' '.join(f"[{x['dtC']:+.3f} df {x['df']:+.3f} j {x['jump']:.3f}]" for x in rows if abs(x['dtC'])<=0.06))
