// Réconciliation des contacts perdus (≤ 3 cm) avant (wAv) / après (wCur) — lecture seule des JSON des sondes SK.
// Usage : node contacts.js <dir sk> > sortie.json  (résumé sur stderr)
const fs = require('fs'), D = process.argv[2], SEEDS = [21, 22, 24], TH = 0.03, out = { seeds: SEEDS, seuil: TH };
const load = (t, s) => JSON.parse(fs.readFileSync(`${D}/${t}${s}.json`, 'utf8')).skC.filter((x) => !x.cut);
const R = (x, n = 3) => (x == null ? null : +(+x).toFixed(n));
let all = [], gestA = 0, gestB = 0, unpA = [], unpB = [];
const agg = { av: { n: 0, le3: 0, reach: {} }, cur: { n: 0, le3: 0, reach: {} } };
for (const s of SEEDS) {
  const A = load('Av', s), B = load('Cur', s); gestA += A.length; gestB += B.length;
  const mb = new Map(B.map((g) => [g.gid, g]));
  for (const ga of A) {
    const gb = mb.get(ga.gid); if (!gb || gb.pid !== ga.pid || Math.abs(gb.t0 - ga.t0) > 1e-3) { unpA.push([s, ga.gid]); continue; }
    ga.contacts.forEach((tc, k) => {
      const a = ga.cD[k], b = gb.cD[k]; if (!a || !b) return;
      for (const [x, m] of [[a, agg.av], [b, agg.cur]]) { m.n++; if (x.df <= TH) m.le3++; const r = x.reach || 'aucune'; m.reach[r] = (m.reach[r] || 0) + 1; }
      all.push({ seed: s, pid: ga.pid, gid: ga.gid, move: ga.move, k, nC: ga.contacts.length, tc, t0: ga.t0, a, b });
    });
  }
  const ma = new Set(A.map((g) => g.gid)); for (const gb of B) if (!ma.has(gb.gid)) unpB.push([s, gb.gid]);
}
// Portée géométrique : distance hanche ↔ surface du ballon (repère du bassin, après le rendu) comparée à la longueur de jambe.
const geo = (x) => { const u = x.eUn; if (!u?.ballBassin || !u?.hancheBassin) return null; const d = Math.hypot(...u.ballBassin.map((v, i) => v - u.hancheBassin[i])); return { dHancheBallon: R(d), legLen: x.legLen, marge: R(d - 0.11 * 1.15 - x.legLen) }; };
const fmt = (c) => { const a = c.a, b = c.b; return { seed: c.seed, joueur: c.pid, geste: c.gid, famille: c.move, contact: c.k, nContacts: c.nC, tRel: c.tc, tMoteur: R(c.t0 + c.tc),
  avant: { df: a.df, portee: a.reach, fente: a.lunge, deplCorps: a.shift, w: a.w, dBall: a.dBall, hBall: a.hBall },
  apres: { df: b.df, portee: b.reach, fente: b.lunge, deplCorps: b.shift, w: b.w, dBall: b.dBall, hBall: b.hBall, jambe: b.leg, e0: b.e0, e1: b.e1, e2: b.e2, e1cible: b.e1t, decalCible: b.tgtOff,
    e40it: b.eLong?.e ?? null, eNeutre: b.eNeu?.e ?? null, eNeutre0: b.eNeu0?.e ?? null, eRelances: b.eUn?.e ?? null, hanche: b.hip, genou: b.knee, legLen: b.legLen, sm: b.sm, stretch: b.stretch, kind: b.kind, geo: geo(b) } }; };
const lost = all.filter((c) => c.a.df <= TH && c.b.df > TH).map(fmt), gained = all.filter((c) => c.a.df > TH && c.b.df <= TH).map(fmt);
Object.assign(out, { gestesAvant: gestA, gestesApres: gestB, nonAppariesAvant: unpA, nonAppariesApres: unpB, contacts: all.length, agregats: agg, perdus: lost, gagnes: gained });
console.log(JSON.stringify(out, null, 1));
console.error(`gestes ${gestA}/${gestB} non appariés ${unpA.length}/${unpB.length} · contacts ${all.length} · ≤3cm ${agg.av.le3} → ${agg.cur.le3} · portée ${JSON.stringify(agg.av.reach)} → ${JSON.stringify(agg.cur.reach)} · perdus ${lost.length} gagnés ${gained.length}`);
for (const c of lost) console.error(`${c.seed} ${c.famille} ${c.joueur}/${c.geste} #${c.contact} df ${c.avant.df}→${c.apres.df} fente ${c.avant.fente} portée ${c.avant.portee}→${c.apres.portee} e0 ${c.apres.e0} e1 ${c.apres.e1} e40 ${c.apres.e40it} eRel ${c.apres.eRelances} w ${c.apres.w} cible ${c.apres.decalCible} hanche ${c.apres.hanche} genou ${c.apres.genou} marge ${c.apres.geo?.marge}`);
for (const c of gained) console.error(`GAGNÉ ${c.seed} ${c.famille} ${c.joueur}/${c.geste} #${c.contact} df ${c.avant.df}→${c.apres.df}`);
