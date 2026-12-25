// node grille.js <passe> [graines] : ancien (d6ff7b9) et nouveau (d7c5039) rejoués sur les mêmes fenêtres du moteur,
// à 30, 60, 120 images/s sur la même grille d'instants (pas 1/240 s), plus 240 et 480 images/s (limite continue).
const { chromium } = require('playwright'); const fs = require('fs'), zlib = require('zlib');
const [pass = '1', seeds = '21,22,24'] = process.argv.slice(2); const O = __dirname;
const { PATCH } = require('./patch.js');
const TR = ({ fr, phase, accu, only }) => {   // accu : instants additionnés, comme les traces archivées ; sinon grille i/fr (décalée de 0,4 ms par l'appelant)
  const v = window.__view, r3d = v.r3d, D6 = v.disp6, G = v.live.gest, L = 105, W = 68, out = [];
  const sv = { gs: G.gestures, cs: G.contacts, sn: D6.snaps, vp: v.players, rp: r3d.players, ev: v._skEv, ap: r3d._apLog }, BR = r3d.ball.geometry.parameters.radius;
  const f4 = (a) => (a == null ? null : +(+a).toFixed(4));
  try { for (const w of v._lab) { if (only && !only.includes(w.g.id)) continue;
    G.gestures = w.gs; G.contacts = w.cs; D6.snaps = w.snaps; v.players = new Map([[w.pid, w.p]]); r3d.players = new Map([[w.pid, w.e]]); r3d.flip = () => w.flip; v._skEv = w.ev;
    const g = w.g, e = w.e, P3 = e.p3, V3 = P3.root.position.constructor, flip = w.flip, dur = g.anim?.dur || 0.5, tEnd = Math.max(g.end ?? g.t0 + dur, g.t0 + dur);
    D6.disp.delete(w.pid); D6._tDprev = null; D6.stepD = 0; const restore = r3d.probeFresh(e); if (D6.probeReset) D6.probeReset();
    const ap0 = e._apPrev; e._apPrev = null;
    const S = D6.snaps, eng = (t) => { let i = S.length - 1; while (i > 0 && S[i].t > t) i--; return S[i]?.st?.get(w.pid) || null; }, foot = (i) => P3.legs[i].ankle.localToWorld(new V3(0.1, -0.05, 0));
    const qs = () => P3.legs.map((l) => [l.hip.rotation.x, l.hip.rotation.z, l.knee.rotation.z].map(f4));
    const rows = []; let pv = null, pr = null, ps = null;
    for (let i = 0, t = g.t0 - 0.3 + phase; t <= tEnd + 0.4; i++, t = accu ? t + 1 / fr : g.t0 - 0.3 + phase + i / fr) {
      if (!D6.sample('contrat', t)) break; const p = D6.disp.get(w.pid); if (!p) break; const B = D6.ballN;
      const [x, z] = r3d.toWorld(p.x, p.y, flip); P3.root.position.set(x, 0, z);
      P3.pose(p, flip, { dt: 1 / fr, clock: t, energy: eng(t)?.energy, ballAng: Math.atan2((B.y - p.y) * W, (B.x - p.x) * L) }); P3.smoothPose(1 / fr);
      P3.root.updateMatrixWorld(true); const q0 = qs(), T0 = [foot(0), foot(1)]; if (p._ik) r3d.applyIK(e, p, flip, B); P3.root.updateMatrixWorld(true); const q1 = qs(), T1 = [foot(0), foot(1)];
      r3d._apLog = []; r3d.antiPen(e, p, flip, B); const ap = r3d._apLog; P3.root.updateMatrixWorld(true); const q2 = qs(), T = [foot(0), foot(1)], R = P3.root.position.clone();
      const [bx, bz] = r3d.toWorld(B.x, B.y, flip), C = new V3(bx, BR + B.h * 26, bz), k = p._ik, d = (a) => a.map((u) => f4(u.distanceTo(C) - BR));
      const row = { t: f4(t - g.t0), q0, q1, q2, d0: d(T0), d1: d(T1), d2: d(T), sm: !!p._skMiss, sk: (p.skillT || 0) > 0 };
      // j : déplacement du bout du pied d'une image à l'autre, corps déduit (définition des rapports précédents) ; jv : écart vectoriel dans le repère du corps
      row.j = pv ? T.map((a, i2) => f4(a.distanceTo(pv[i2]) - R.distanceTo(pr))) : [0, 0]; row.jb = ps ? T1.map((a, i2) => f4(a.distanceTo(ps[i2]) - R.distanceTo(pr))) : [0, 0]; pv = T; ps = T1; pr = R;
      if (ap.length) row.ap = ap.map((a) => { const o = { ...a }; delete o.pid; return o; });
      if (k) row.ik = { w: f4(k.w), dtc: f4(k.dtc), reach: k.reach || null, sync: !!k.sync, tie: !!k.tie, rel: !!k.rel, leg: k.legUsed ?? null, own: k.gid === g.id, gid: k.gid };
      rows.push(row);
    }
    e._apPrev = ap0; restore();
    out.push({ gid: g.id, pid: g.pid, nom: w.p.name || w.p.n || null, move: g.src, t0: f4(g.t0), dur, end: f4(tEnd - g.t0), cs: w.cs.filter((c) => c.gid === g.id && c.role === 'principal').map((c) => ({ t: f4(c.t - g.t0), part: c.part })), mine: w.cs.filter((c) => c.pid === g.pid).map((c) => f4(c.t - g.t0)), rows });
  } } finally { G.gestures = sv.gs; G.contacts = sv.cs; D6.snaps = sv.sn; v.players = sv.vp; r3d.players = sv.rp; v._skEv = sv.ev; r3d._apLog = sv.ap; delete r3d.flip; }
  return out;
};
const EPS = 0.0004, FIN = [6166, 5221, 6745, 6750, 382], GR = [];
for (const [fr, n] of [[30, 8], [60, 4], [120, 2]]) for (let k = 0; k < n; k++) GR.push([`${fr}_${k}`, { fr, phase: k / 240 + EPS }]);
for (const fr of [240, 480, 960]) GR.push([`${fr}_0`, { fr, phase: EPS, only: FIN }]);
for (const [n, fr, ph] of [['30_0', 30, 0], ['30_0.5', 30, 0.5], ['60_0', 60, 0], ['60_0.5', 60, 0.5], ['120_0', 120, 0]]) GR.push(['arch_' + n, { fr, phase: ph / fr, accu: true }]);
module.exports = { TR, GR };
if (require.main === module) (async () => { await Promise.all(seeds.split(',').map(async (s) => {
  const b = await chromium.connectOverCDP('http://127.0.0.1:93' + s), pg = b.contexts()[0].pages()[0]; pg.setDefaultTimeout(0); const o = {};
  for (const v of ['ancien', 'nouveau']) { const m = await pg.evaluate(PATCH, v); for (const [n, a] of GR) o[`${v}_${n}`] = await pg.evaluate(TR, a); console.log(s, m, o[`${v}_60_0`].length, 'gestes'); }
  await pg.evaluate(PATCH, 'page'); fs.writeFileSync(`${O}/gr${pass}_${s}.json.gz`, zlib.gzipSync(JSON.stringify(o))); })); process.exit(0); })().catch((e) => { console.error(e); process.exit(1); });
