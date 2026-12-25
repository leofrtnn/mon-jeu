// node perf.js <etiquette> <graines simultanées> <tours> <ralenti CPU> <cadences> : temps de applyIK + antiPen sur les images de touche de geste technique
// (mêmes images pour les deux versions). Séries ancien / nouveau / nouveau bis (témoin de bruit), ordre tournant, une passe de chauffe non comptée après chaque changement de code.
const { chromium } = require('playwright'); const fs = require('fs'); const { PATCH } = require('./patch.js');
const [tag, seeds = '21', rounds = '12', thr = '1', cad = '30,60,120'] = process.argv.slice(2);
const RUN = ({ fr }) => {
  const v = window.__view, r3d = v.r3d, D6 = v.disp6, G = v.live.gest, L = 105, W = 68, sv = { gs: G.gestures, cs: G.contacts, sn: D6.snaps, vp: v.players, rp: r3d.players, ev: v._skEv, ap: r3d._apLog };
  let n = 0, ik = 0, mx = 0, all = 0, nAll = 0; r3d._apLog = null; const per = [];
  try { for (const w of v._lab) {
    G.gestures = w.gs; G.contacts = w.cs; D6.snaps = w.snaps; v.players = new Map([[w.pid, w.p]]); r3d.players = new Map([[w.pid, w.e]]); r3d.flip = () => w.flip; v._skEv = w.ev;
    const g = w.g, e = w.e, P3 = e.p3, flip = w.flip, dur = g.anim?.dur || 0.5, tEnd = Math.max(g.end ?? g.t0 + dur, g.t0 + dur);
    D6.disp.delete(w.pid); D6._tDprev = null; D6.stepD = 0; const restore = r3d.probeFresh(e); if (D6.probeReset) D6.probeReset(); const ta = performance.now();
    for (let i = 0, t; (t = g.t0 - 0.3 + i / fr) <= tEnd + 0.4; i++) {
      if (!D6.sample('contrat', t)) break; const p = D6.disp.get(w.pid); if (!p) break; const B = D6.ballN, [x, z] = r3d.toWorld(p.x, p.y, flip); P3.root.position.set(x, 0, z);
      P3.pose(p, flip, { dt: 1 / fr, clock: t, ballAng: Math.atan2((B.y - p.y) * W, (B.x - p.x) * L) }); P3.smoothPose(1 / fr); P3.root.updateMatrixWorld(true);
      const near = w.cs.some((c) => c.pid === g.pid && c.role === 'principal' && c.gid === g.id && Math.abs(c.t - t) <= 0.115);   // (mêmes images dans les deux versions)
      const t0 = performance.now(); if (p._ik) r3d.applyIK(e, p, flip, B); r3d.antiPen(e, p, flip, B); const d = performance.now() - t0; nAll++;
      if (near) { n++; ik += d; per.push(d); }
    }
    all += performance.now() - ta; restore();
  } } finally { G.gestures = sv.gs; G.contacts = sv.cs; D6.snaps = sv.sn; v.players = sv.vp; r3d.players = sv.rp; v._skEv = sv.ev; r3d._apLog = sv.ap; delete r3d.flip; }
  per.sort((a, b) => a - b); return { n, ik: +ik.toFixed(3), all: +all.toFixed(2), nAll, p95: +per[Math.floor(per.length * 0.95)].toFixed(3), max: +per[per.length - 1].toFixed(3) };
};
(async () => { const os = require('os'), T0 = Date.now(), load0 = os.loadavg(); await Promise.all(seeds.split(',').map(async (s) => {
  const b = await chromium.connectOverCDP('http://127.0.0.1:93' + s), pg = b.contexts()[0].pages()[0]; pg.setDefaultTimeout(0); const c = await pg.context().newCDPSession(pg); if (+thr > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: +thr });
  const V = ['ancien', 'nouveau', 'nouveau bis'], out = [];
  for (let i = 0; i < +rounds; i++) for (const v of [0, 1, 2].map((k) => V[(k * (i % 2 ? 2 : 1) + i) % 3])) { await pg.evaluate(PATCH, v === 'ancien' ? v : 'nouveau9'); await pg.evaluate(RUN, { fr: 60 }); for (const fr of cad.split(',').map(Number)) out.push({ i, v, fr, ...(await pg.evaluate(RUN, { fr })) }); }
  if (+thr > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await pg.evaluate(PATCH, 'page');
  fs.writeFileSync(`${__dirname}/perf_${tag}_${s}.json`, JSON.stringify({ tag, graine: +s, simultanees: seeds, tours: +rounds, ralenti: +thr, charge0: load0, charge1: os.loadavg(), duree_s: (Date.now() - T0) / 1000, cpu: os.cpus()[0].model, coeurs: os.cpus().length, resolution: await pg.evaluate(() => { let m = 9; for (let i = 0; i < 3e5; i++) { const a = performance.now(), b = performance.now(); if (b > a) m = Math.min(m, b - a); } return m; }), navigateur: b.version(), mesures: out })); })); console.log(tag, seeds, ((Date.now() - T0) / 1000).toFixed(0) + ' s'); process.exit(0); })().catch((e) => { console.error(e); process.exit(1); });
