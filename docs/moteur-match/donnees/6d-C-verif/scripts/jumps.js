// Comparaison image par image des traces de sauts (jump-trace.cjs) : 6d-B (ee591a1) contre version actuelle.
// Usage : node jumps.js <dir jt> <tagA> <tagB> <reset>  → JSON sur stdout, résumé sur stderr
const fs = require('fs'), [D, TA, TB, RS] = process.argv.slice(2), out = [];
const V = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const eps = (rows) => { const e = []; let cur = null;
  rows.forEach((r, i) => { const j = Math.max(...r.jump); if (j > 0.5) { if (!cur) { cur = { rel0: r.rel, t0: r.t, n: 0, max: 0, frames: [] }; e.push(cur); } cur.n++; cur.max = Math.max(cur.max, j);
      const p = rows[i - 1], leg = r.jump[0] >= r.jump[1] ? 0 : 1, st = p ? [0, 1, 2].map((s) => +V(r.toe[s][leg], p.toe[s][leg]).toFixed(3)) : null;
      cur.frames.push({ rel: r.rel, jump: +j.toFixed(3), leg, depl: st, q2: r.q[2][leg], q1: r.q[1][leg], skillT: r.skillT, skill: r.skill, ik: r.ik, df: r.df }); }
    else if (cur && j < 0.5) { cur.relEnd = r.rel; cur = null; } });
  // durée : images pendant lesquelles la jambe reste à la butée (hanche −1,6, genou 0) après l'anti-pénétration
  for (const x of e) { x.max = +x.max.toFixed(3); const rows2 = rows.filter((r) => r.rel >= x.rel0 - 1e-6); let k = 0; for (const r of rows2) { const lg = x.frames[0].leg; if (Math.abs(r.q[2][lg][2] + 1.6) < 0.02 && Math.abs(r.q[2][lg][3]) < 0.02 && !(Math.abs(r.q[1][lg][2] + 1.6) < 0.02 && Math.abs(r.q[1][lg][3]) < 0.02)) k++; else break; } x.butee = k; x.dureeS = +(k / 60).toFixed(3); }
  return e; };
const load = (t) => JSON.parse(fs.readFileSync(`${D}/${t}`, 'utf8'));
for (const sd of [21, 22, 24]) {
  const fa = `${TA}_${sd}_keys.json`, fb = `${TB}_${sd}_${RS}.json`; if (!fs.existsSync(`${D}/${fa}`) || !fs.existsSync(`${D}/${fb}`)) { console.error('manque', sd); continue; }
  const A = load(fa), B = load(fb);
  A.targets.forEach((a, i) => { const b = B.targets[i]; const mb = new Map(b.rows.map((r) => [r.rel.toFixed(3), r]));
    let engDiff = 0, n = 0, ballDiff = 0, rootDiff = 0; for (const r of a.rows) { const s = mb.get(r.rel.toFixed(3)); if (!s) continue; n++; engDiff = Math.max(engDiff, ...r.eng.map((v, k) => Math.abs(v - s.eng[k]))); ballDiff = Math.max(ballDiff, V(r.ball, s.ball)); rootDiff = Math.max(rootDiff, V(r.root, s.root)); }
    const rec = { seed: sd, pid: a.pid, t0: a.t0given ?? a.t0, gid: b.gid, move: b.move, imagesCommunes: n, ecartMoteurMax: +engDiff.toExponential(2), ecartBallonMax: +ballDiff.toFixed(4), ecartRacineMax: +rootDiff.toFixed(4), sautsA: eps(a.rows), sautsB: eps(b.rows) };
    out.push(rec);
    const f = (e) => e.map((x) => `${x.rel0.toFixed(3)} (${x.max} m, ${x.n} im., butée ${x.dureeS} s, étapes ${JSON.stringify(x.frames[0].depl)})`).join(' ; ') || 'aucun';
    console.error(`${sd} ${a.pid} ${b.move}/${b.gid} t0 ${rec.t0} · moteur Δ${rec.ecartMoteurMax} ballon Δ${rec.ecartBallonMax} racine Δ${rec.ecartRacineMax} (${n} im.)\n   ${TA}: ${f(rec.sautsA)}\n   ${TB}: ${f(rec.sautsB)}`);
  });
}
console.log(JSON.stringify(out, null, 1));
