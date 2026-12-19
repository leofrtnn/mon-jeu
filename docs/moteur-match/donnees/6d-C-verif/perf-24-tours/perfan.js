// Analyse appariée : a = version de référence, b = version comparée. node perfan.js [dir] [nomA] [nomB]
const fs=require('fs'),D=(process.argv[2]||__dirname+'/perf')+'/',NA=process.argv[3]||'A',NB=process.argv[4]||'B';
const st=(a)=>{const s=[...a].sort((x,y)=>x-y),n=s.length,m=a.reduce((x,y)=>x+y,0)/n,sd=Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/(n-1||1)),q=(p)=>{const i=(n-1)*p,lo=Math.floor(i);return s[lo]+(s[Math.min(n-1,lo+1)]-s[lo])*(i-lo)};return {n,med:q(.5),mean:m,sd,q1:q(.25),q3:q(.75),min:s[0],max:s[n-1]}};
const tq=(df)=>{const T={1:12.71,2:4.30,3:3.18,4:2.78,5:2.57,6:2.45,7:2.36,8:2.31,9:2.26,10:2.23,12:2.18,15:2.13,20:2.09,25:2.06,30:2.04,40:2.02};let k=Object.keys(T).map(Number).filter(x=>x<=df).pop()||1;return T[k];};
const f=(x,d=1)=>x.toFixed(d);
const load=(fn)=>{try{return fs.readFileSync(D+fn,'utf8').split('\n').filter(l=>l.startsWith('{')).map(l=>JSON.parse(l))}catch(e){return []}};
const N=Math.max(...fs.readdirSync(D).map(x=>+(x.match(/_(\d+)\.txt$/)||[0,0])[1]));
// bootstrap IC de la médiane des écarts (graine fixe)
const boot=(d)=>{let s=12345;const r=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};const B=[];for(let k=0;k<4000;k++){const x=d.map(()=>d[Math.floor(r()*d.length)]);B.push(st(x).med);}B.sort((a,b)=>a-b);return [B[100],B[3899]];};
const sign=(d)=>{const n=d.filter(x=>x!==0).length,k=d.filter(x=>x>0).length;let p=0;const C=(n,k)=>{let c=1;for(let i=0;i<k;i++)c=c*(n-i)/(i+1);return c};const lo=Math.min(k,n-k);for(let i=0;i<=lo;i++)p+=C(n,i);return Math.min(1,2*p/2**n);};
for(const sp of [1,4]){console.log(`\n## processeur ×${sp} (ralentissement émulé, pas la vitesse du jeu)`);
 const R={},cond={};for(let i=1;i<=N;i++)for(const v of ['a','b']){const L=load(`${v}${sp}_${i}.txt`);if(!L.length)continue;(cond[v]||=[]).push(...L.map(x=>x.load1));for(const mode of ['contrat','direct']){const w=L.filter(x=>x.mode===mode);if(!w.length)continue;
   (R[v+mode]||=[])[i]={med:st(w.map(x=>x.medianMs)).med,mean:w.reduce((a,x)=>a+x.meanMs*x.frames,0)/w.reduce((a,x)=>a+x.frames,0),p95:st(w.map(x=>x.p95Ms)).med,fr:w.reduce((a,x)=>a+x.frames,0),g:w.reduce((a,x)=>a+x.gameS,0),wsd:st(w.map(x=>x.meanMs)).sd};}}
 for(const v of ['a','b'])if(cond[v])console.log(`  conditions ${v==='a'?NA:NB} : charge 1 min médiane ${f(st(cond[v]).med,2)} (min ${f(st(cond[v]).min,2)}, max ${f(st(cond[v]).max,2)})`);
 for(const mode of ['direct','contrat']){console.log(`### mode ${mode}`);
  for(const v of ['a','b']){const a=(R[v+mode]||[]).filter(Boolean);if(!a.length)continue;const s=st(a.map(x=>x.med)),m=st(a.map(x=>x.mean)),p=st(a.map(x=>x.p95));
   console.log(`  ${v==='a'?NA:NB} : tours ${s.n} | médiane des médianes ${f(s.med)} ms (IQR ${f(s.q1)}–${f(s.q3)}, min ${f(s.min)}, max ${f(s.max)}) | moyenne ${f(m.mean)} ms (écart-type entre tours ${f(m.sd)}) | p95 médian ${f(p.med)} | images/tour ${f(st(a.map(x=>x.fr)).med,0)} | jeu/tour ${f(st(a.map(x=>x.g)).med)} s | écart-type entre fenêtres d'un tour (même code) ${f(st(a.map(x=>x.wsd)).med)} ms`);}
  for(const key of ['mean','med','p95']){const d=[];for(let i=1;i<=N;i++){const A=R['a'+mode]?.[i],B=R['b'+mode]?.[i];if(A&&B)d.push(B[key]-A[key]);}
   if(!d.length)continue;const s=st(d),ci=tq(d.length-1)*s.sd/Math.sqrt(d.length),bc=boot(d),ds=[...d].sort((x,y)=>x-y),cut=Math.max(1,Math.round(d.length*0.1)),tr=ds.slice(cut,ds.length-cut),trm=tr.reduce((x,y)=>x+y,0)/tr.length;
   const rel=st((R['a'+mode]||[]).filter(Boolean).map(x=>x[key])).med;
   console.log(`  écart apparié ${NB} − ${NA} (${key==='mean'?'moyenne':key==='med'?'médiane':'p95'} des images) : médiane ${f(s.med,2)} ms [IC95 bootstrap ${f(bc[0],2)} ; ${f(bc[1],2)}] · moyenne ${f(s.mean,2)} ± ${f(ci,2)} (IC95 t) · écart-type ${f(s.sd,2)} · min ${f(s.min,2)} max ${f(s.max,2)} · moyenne tronquée 10 % ${f(trm,2)} · ${NB} plus lent sur ${d.filter(x=>x>0).length}/${d.length} tours (test du signe p=${f(sign(d),3)}) · relatif ${f(100*s.med/rel,1)} %`);}
 }
 for(const v of ['a','b']){const r=[];for(let i=1;i<=N;i++){const c=R[v+'contrat']?.[i],dd=R[v+'direct']?.[i];if(c&&dd)r.push(c.mean/dd.mean);}if(r.length){const s=st(r);console.log(`  rapport contrat/direct ${v==='a'?NA:NB} : médiane ${s.med.toFixed(3)} (min ${s.min.toFixed(3)}, max ${s.max.toFixed(3)})`);}}
}
