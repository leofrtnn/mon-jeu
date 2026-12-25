# rejeu indépendant (match rejoué après redémarrage) contre traces archivées du rapport précédent, mêmes cadences et décalages
import json,gzip,sys
Y='/tmp/claude-0/s/899846484430/scratchpad/y/'
C=[('ancien','arch_30_0','base_30_0'),('ancien','arch_30_0.5','base_30_0.5'),('ancien','arch_60_0','t0'),('ancien','arch_60_0.5','base_60_0.5'),('ancien','arch_120_0','base_120_0'),('nouveau','arch_30_0','new_30_0'),('nouveau','arch_30_0.5','new_30_0.5'),('nouveau','arch_60_0','t6'),('nouveau','arch_60_0.5','new_60_0.5'),('nouveau','arch_120_0','new_120_0')]
for s in map(int,sys.argv[1:]):
    D=json.load(gzip.open(f'gr1_{s}.json.gz'))
    for v,k,t in C:
        A={x['gid']:x for x in json.load(open(f'{Y}tr_{t}_{s}.json'))}; B={x['gid']:x for x in D[f'{v}_{k}']}; mx=0; diff=[]
        for i in set(A)&set(B):
            m=max([abs(a['df'][l]-b['d2'][l]) for a,b in zip(A[i]['rows'],B[i]['rows']) for l in (0,1)]+[0]); 
            if m>.0011 or len(A[i]['rows'])!=len(B[i]['rows']): diff.append((i,round(m,3)))
        print(s,v,k,'communs',len(set(A)&set(B)),'absents',set(A)^set(B),'différents',diff)
