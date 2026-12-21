// Comparaison appariée de deux séries de sondes SK : node comp.js <dir sk> <tagA> <tagB> [tagRef=Av]
// Contacts (pied ↔ ballon au contact), portée, sauts, faux contacts, pénétrations ; bilan des contacts contre la référence
// « avant » (affichage 5ac3556) : perdus, gagnés, groupes.
const fs = require('fs'), [D, TA, TB, TR = 'Av'] = process.argv.slice(2), SEEDS = [21, 22, 24], TH = 0.03;
const load = (t, s) => JSON.parse(fs.readFileSync(`${D}/${t}${s}.json`, 'utf8')).skC.filter((x) => !x.cut);
const out = { A: TA, B: TB, R: TR, contacts: [], agg: {} }, R = (x) => (x == null ? null : +(+x).toFixed(3));
const aggOf = () => ({ g: 0, n: 0, le3: 0, reach: {}, jf: 0, jg: 0, ph: {}, fakeI: 0, fakeG: 0, pen: 0, penG: 0, dfs: [] });
const ag = { [TR]: aggOf(), [TA]: aggOf(), [TB]: aggOf() };
for (const s of SEEDS) {
  const S = { [TR]: load(TR, s), [TA]: load(TA, s), [TB]: load(TB, s) }, M = Object.fromEntries(Object.entries(S).map(([k, a]) => [k, new Map(a.map((g) => [g.gid, g]))]));
  for (const k of [TR, TA, TB]) for (const g of S[k]) { const a = ag[k]; a.g++; if (g.eps.length) a.jg++; for (const e of g.eps) { a.jf++; a.ph[e.ph] = (a.ph[e.ph] || 0) + 1; } a.fakeI += g.fake; if (g.fake) a.fakeG++; a.pen += g.pen; if (g.pen) a.penG++;
    g.cD.forEach((c) => { if (!c) return; a.n++; a.dfs.push(c.df); if (c.df <= TH) a.le3++; a.reach[c.reach || 'aucune'] = (a.reach[c.reach || 'aucune'] || 0) + 1; }); }
  for (const gr of S[TR]) { const ga = M[TA].get(gr.gid), gb = M[TB].get(gr.gid); if (!ga || !gb) continue;
    gr.cD.forEach((cr, i) => { const ca = ga.cD[i], cb = gb.cD[i]; if (!cr || !ca || !cb) return;
      out.contacts.push({ seed: s, pid: gr.pid, gid: gr.gid, move: gr.move, k: i, ref: cr.df, a: ca.df, b: cb.df, reachA: ca.reach, reachB: cb.reach, wA: ca.w, wB: cb.w, kneeB: cb.knee, hipB: cb.hip }); }); }
}
const q = (v, p) => { const s = [...v].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
for (const k of [TR, TA, TB]) { const a = ag[k]; a.med = R(q(a.dfs, 0.5)); a.p90 = R(q(a.dfs, 0.9)); delete a.dfs; }
out.agg = ag;
const C = out.contacts, ch = C.filter((c) => Math.abs(c.a - c.b) > 0.005);
out.changes = ch; out.lostVsRef = { A: C.filter((c) => c.ref <= TH && c.a > TH).length, B: C.filter((c) => c.ref <= TH && c.b > TH).length };
out.gainedVsRef = { A: C.filter((c) => c.ref > TH && c.a <= TH).length, B: C.filter((c) => c.ref > TH && c.b <= TH).length };
console.log(JSON.stringify(out, null, 1));
const e = console.error;
e(`contacts appariés ${C.length}`);
for (const k of [TR, TA, TB]) { const a = ag[k]; e(`${k}: gestes ${a.g} contacts ${a.n} ≤3cm ${a.le3} médiane ${a.med} p90 ${a.p90} portée ${JSON.stringify(a.reach)} sauts ${a.jf}/${a.jg} ${JSON.stringify(a.ph)} faux ${a.fakeI}/${a.fakeG} pén ${a.pen}/${a.penG}`); }
e(`contre ${TR} : perdus ${JSON.stringify(out.lostVsRef)} gagnés ${JSON.stringify(out.gainedVsRef)}`);
e(`${TA} → ${TB} : ${ch.length} contacts changés de plus de 5 mm (plus proches ${ch.filter((c) => c.b < c.a).length}, plus éloignés ${ch.filter((c) => c.b > c.a).length}) ; franchissent 3 cm : vers ≤ ${ch.filter((c) => c.a > TH && c.b <= TH).length}, vers > ${ch.filter((c) => c.a <= TH && c.b > TH).length}`);
for (const c of ch) e(`  ${c.seed} ${c.move} ${c.pid}/${c.gid} #${c.k} : ${c.a} → ${c.b} (réf ${c.ref}) portée ${c.reachA}→${c.reachB} w ${c.wA}→${c.wB} genou ${c.kneeB}`);
