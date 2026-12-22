// node run.js <tag> <variant: base|url-suffix> [seeds] [fr] [phase] : trace + probeSK sur les fenêtres gardées
const { chromium } = require('playwright'); const fs = require('fs');
const [tag, variant, seeds = '21,22,24', fr = '60', phase = '0', noSK] = process.argv.slice(2); const O = __dirname;
const TR = ({ fr, phase, noSK }) => {
  const v = window.__view, r3d = v.r3d, D6 = v.disp6, G = v.live.gest, L = 105, W = 68, out = [];
  const sv = { gs: G.gestures, cs: G.contacts, sn: D6.snaps, vp: v.players, rp: r3d.players, ev: v._skEv }, BR = r3d.ball.geometry.parameters.radius;
  const sk = [];
  try { for (const w of v._lab) {
    G.gestures = w.gs; G.contacts = w.cs; D6.snaps = w.snaps; v.players = new Map([[w.pid, w.p]]); r3d.players = new Map([[w.pid, w.e]]); r3d.flip = () => w.flip; v._skEv = w.ev;
    D6.disp.delete(w.pid); D6._tDprev = null; D6.stepD = 0;
    const g = w.g, e = w.e, P3 = e.p3, V3 = P3.root.position.constructor, flip = w.flip, dur = g.anim?.dur || 0.5, tEnd = Math.max(g.end ?? g.t0 + dur, g.t0 + dur);
    if (!noSK) sk.push(...r3d.probeSK('contrat', g.t0 - 1e-4, g.t0 + 1e-4));
    D6.disp.delete(w.pid); D6._tDprev = null; D6.stepD = 0;
    const restore = r3d.probeFresh(e); if (D6.probeReset) D6.probeReset();
    const S = D6.snaps, eng = (t) => { let i = S.length - 1; while (i > 0 && S[i].t > t) i--; return S[i]?.st?.get(w.pid) || null; }, foot = (i) => P3.legs[i].ankle.localToWorld(new V3(0.1, -0.05, 0));
    const f4 = (a) => (a == null ? null : +(+a).toFixed(4)), vv = (q) => [f4(q.x), f4(q.y), f4(q.z)], qs = () => P3.legs.map((l) => [l.hip.rotation.x, l.hip.rotation.y, l.hip.rotation.z, l.knee.rotation.z].map(f4));
    const cs = w.cs.filter((c) => c.gid === g.id && c.role === 'principal').map((c) => ({ t: f4(c.t - g.t0), part: c.part })), mine = w.cs.filter((c) => c.pid === g.pid).map((c) => f4(c.t - g.t0));
    const rows = []; let pv = null, pr = null;
    for (let t = g.t0 - 0.3 + phase / fr; t <= tEnd + 0.4; t += 1 / fr) {
      if (!D6.sample('contrat', t)) break; const p = D6.disp.get(w.pid); if (!p) break; const B = D6.ballN;
      const [x, z] = r3d.toWorld(p.x, p.y, flip); P3.root.position.set(x, 0, z);
      P3.pose(p, flip, { dt: 1 / fr, clock: t, energy: eng(t)?.energy, ballAng: Math.atan2((B.y - p.y) * W, (B.x - p.x) * L) }); P3.smoothPose(1 / fr);
      P3.root.updateMatrixWorld(true); const q0 = qs(), T0 = [foot(0), foot(1)]; if (p._ik) r3d.applyIK(e, p, flip, B); P3.root.updateMatrixWorld(true); const q1 = qs(), T1 = [foot(0), foot(1)];
      r3d.antiPen(e, p, flip, B); P3.root.updateMatrixWorld(true); const q2 = qs(), T = [foot(0), foot(1)], R = P3.root.position.clone();
      const [bx, bz] = r3d.toWorld(B.x, B.y, flip), C = new V3(bx, BR + B.h * 26, bz), k = p._ik;
      const row = { t: f4(t - g.t0), q0, q1, q2, T: T.map(vv), C: vv(C), R: vv(R), df: T.map((a) => f4(a.distanceTo(C) - BR)), sk: (p.skillT || 0) > 0 ? p.skill : null };
      row.j = pv ? T.map((a, i) => f4(a.distanceTo(pv[i]) - R.distanceTo(pr))) : [0, 0]; pv = T; pr = R;
      if (k) { const lg = k.legUsed; row.ik = { w: f4(k.w), dtc: f4(k.dtc), reach: k.reach || null, rf: !!k.reachFix, sync: !!k.sync, leg: lg ?? null, st: !!k.stretch, un: !!k.unstick, gid: k.gid, own: k.gid === g.id };
        if (lg != null) { const hip = P3.legs[lg].hip.getWorldPosition(new V3()); row.ik.hb = f4(C.distanceTo(hip) - BR); row.ik.e0 = f4(T0[lg].distanceTo(C) - BR); row.ik.e1 = f4(T1[lg].distanceTo(C) - BR); } }
      rows.push(row);
    }
    restore(); out.push({ gid: g.id, pid: g.pid, move: g.src, t0: f4(g.t0), dur, end: f4(tEnd - g.t0), cs, mine, rows });
  } } finally { G.gestures = sv.gs; G.contacts = sv.cs; D6.snaps = sv.sn; v.players = sv.vp; r3d.players = sv.rp; v._skEv = sv.ev; delete r3d.flip; }
  return { out, sk };
};
const PATCH = async (sfx) => {
  const w = window; w.__orig ||= (() => { const V = w.__view.r3d.constructor.prototype, P = [...w.__view.r3d.players.values()][0].p3; const o = { D: w.__view.disp6.constructor.prototype, V, P: [], ev: [w.__evA, w.__evM] };
    const cl = w.__evM('({ P3: typeof Player3D !== "undefined" ? Player3D : null })'); let pr = Object.getPrototypeOf(P); while (pr && pr !== Object.prototype) { if (Object.prototype.hasOwnProperty.call(pr, 'ikLeg') || Object.prototype.hasOwnProperty.call(pr, 'pose')) o.P.push(pr); pr = Object.getPrototypeOf(pr); }
    const snap = (x) => Object.fromEntries(Object.getOwnPropertyNames(x).map((k) => [k, Object.getOwnPropertyDescriptor(x, k)])); o.s = { D: snap(o.D), V: snap(V), P: o.P.map(snap) }; return o; })();
  const o = w.__orig, put = (x, d) => { for (const k in d) if (k !== 'constructor') Object.defineProperty(x, k, d[k]); };
  put(o.D, o.s.D); put(o.V, o.s.V); o.P.forEach((x, i) => put(x, o.s.P[i]));
  if (sfx === 'base') return 'base ' + o.P.length;
  const A = await import('/js/ui/animSync.js?v=' + sfx), M = await import('/js/ui/match3d.js?v=' + sfx); const ev = w.__evM; void M;
  const ds = (x) => Object.fromEntries(Object.getOwnPropertyNames(x).map((k) => [k, Object.getOwnPropertyDescriptor(x, k)]));
  const names = o.P.map((x) => x.constructor.name);
  put(o.D, ds(A.DisplayBuffer.prototype)); put(o.V, ds(ev(o.V.constructor.name).prototype)); o.P.forEach((x, i) => put(x, ds(ev(names[i]).prototype)));
  return 'variante ' + sfx + ' ' + names.join();
};
module.exports = { TR, PATCH };
if (require.main === module) (async () => { await Promise.all(seeds.split(',').map(async (s) => {
  const b = await chromium.connectOverCDP('http://127.0.0.1:93' + s); const pg = b.contexts()[0].pages()[0];
  const m = await pg.evaluate(PATCH, variant === 'base' ? 'base' : String(Date.now())); const r = await pg.evaluate(TR, { fr: +fr, phase: +phase, noSK: !!noSK });
  fs.writeFileSync(`${O}/tr_${tag}_${s}.json`, JSON.stringify(r.out)); if (!noSK) fs.writeFileSync(`${O}/sk_${tag}${s}.json`, JSON.stringify({ skC: r.sk }));
  console.log(s, m, r.out.length, 'gestes'); })); process.exit(0); })().catch((e) => { console.error(e); process.exit(1); });
