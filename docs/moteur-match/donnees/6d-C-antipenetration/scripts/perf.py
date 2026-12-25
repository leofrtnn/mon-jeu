import json,glob,statistics as st,random
random.seed(1)
for f in sorted(glob.glob('perf_*.json')):
    d=json.load(open(f)); M=d['mesures']; print(f"== {d['tag']} graine {d['graine']} tours {d['tours']} ralenti x{d['ralenti']} charge {d['charge0'][0]:.1f}->{d['charge1'][0]:.1f} durée {d['duree_s']:.0f}s résolution {d['resolution']:.3f} ms {d['cpu']} x{d['coeurs']} Chromium {d['navigateur']}")
    for fr in sorted({m['fr'] for m in M}):
        g={v:[m for m in sorted(M,key=lambda m:m['i']) if m['v']==v and m['fr']==fr] for v in ('ancien','nouveau','nouveau bis')}
        n=g['ancien'][0]['n']; q=lambda a:(st.quantiles(a,n=4)[0],st.median(a),st.quantiles(a,n=4)[2])
        def ci(x):
            b=sorted(st.median(random.choices(x,k=len(x))) for _ in range(4000)); return b[100],b[3899]
        o=[]
        for v in g: a=[m['ik']/n*1000 for m in g[v]]; lo,md,hi=q(a); o.append(f"{v} {md:.0f} µs [{lo:.0f}-{hi:.0f}] p95 {st.median([m['p95'] for m in g[v]]):.2f} max {max(m['max'] for m in g[v]):.1f}")
        dn=[(b['ik']-a['ik'])/n*1000 for a,b in zip(g['ancien'],g['nouveau'])]; db=[(b['ik']-a['ik'])/n*1000 for a,b in zip(g['nouveau bis'],g['nouveau'])]
        tot=[b['ik']-a['ik'] for a,b in zip(g['ancien'],g['nouveau'])]; al=[(b['all']/a['all']-1)*100 for a,b in zip(g['ancien'],g['nouveau'])]
        c=ci(dn); e=ci(db); print(f"  {fr} ips n={n} | "+' | '.join(o)); print(f"      nouveau-ancien {st.median(dn):+.1f} µs/image IC95 [{c[0]:+.1f};{c[1]:+.1f}] étendue [{min(dn):+.0f};{max(dn):+.0f}] | total {st.median(tot):+.1f} ms | témoin {st.median(db):+.1f} [{e[0]:+.1f};{e[1]:+.1f}] | rejeu complet {st.median(al):+.1f} %")
