import json,sys
C=json.load(open(sys.argv[1]))['contacts']   # comp.js Cur Fin2 Av
G={('21',966,0):'A',('21',1357,0):'A',('21',4919,0):'A',('21',5523,0):'A',('21',7787,2):'A',('22',1573,0):'A',('22',7440,0):'A',('24',32,0):'A',('24',578,1):'A',('24',807,1):'A',('24',4357,0):'A',('24',5778,0):'A',('24',7303,0):'A',
   ('24',578,2):'B1',('24',4911,0):'B1',('24',5221,0):'B1',('24',5778,1):'B1',('22',4887,1):'B2',('21',5785,1):'C',('22',3584,4):'C',('24',4683,1):'C'}
T=0.03
lost=[c for c in C if c['ref']<=T and c['b']>T]; gained=[c for c in C if c['ref']>T and c['b']<=T]
lostCur=[c for c in C if c['ref']<=T and c['a']>T]
print('appariés',len(C),'≤3 Av',sum(c['ref']<=T for c in C),'Cur',sum(c['a']<=T for c in C),'Fin2',sum(c['b']<=T for c in C))
print('perdus vs Av: Cur',len(lostCur),'Fin2',len(lost))
for c in lost: print('  P',c['seed'],c['pid'],c['gid'],c['k'],c['move'],c['ref'],'->',c['a'],'->',c['b'],c['reachB'],G.get((str(c['seed']),c['gid'],c['k']),'?'))
print('gagnés vs Av (Fin2)',len(gained))
for c in gained: print('  G',c['seed'],c['pid'],c['gid'],c['k'],c['move'],c['ref'],'->',c['a'],'->',c['b'],c['reachB'])
print('les 21 perdus du rapport précédent, état final:')
for (s,g,k),gr in G.items():
  m=[c for c in C if str(c['seed'])==s and c['gid']==g and c['k']==k]
  print('  ',gr,s,g,k, (m[0]['ref'],m[0]['a'],m[0]['b'],m[0]['reachB']) if m else 'non apparié')
