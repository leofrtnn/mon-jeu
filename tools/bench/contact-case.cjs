/**
 * Banc d'un contact de geste technique (6d-C, dernière correction ciblée) : rejoue, comme la sonde des gestes
 * techniques (départ t0 − 0,3 s, état remis à zéro par probeFresh, pas de 1/60 s), l'image de contact du moteur
 * d'un geste donné et relève l'intérieur du calcul : portée (hanche ↔ ballon, longueur de jambe), cible de la
 * cinématique inverse (point de contact du moteur) contre ballon affiché, instant de l'image contre instant du
 * contact, poids, itérations du calcul de jambe, pose et limites. Outil de mesure seulement.
 * Usage : SEED=n CC="gid:k,…" [JSON=fichier] node tools/bench/contact-case.cjs
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const ROOT = path.join(__dirname, '..', '..');
const SECS = +(process.argv[2] || 60);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const serve = () => new Promise((resolve) => {
  const srv = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    const file = path.join(ROOT, url === '/' ? 'index.html' : url);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  srv.listen(0, () => resolve(srv));
});


// Rejeu d'un contact (exécuté dans la page) : même chaîne que la sonde des gestes techniques.
const CCASE = (v, tc) => {
  const r3d = v.r3d, D6 = v.disp6, G = v.live.gest, g = G.gestures.find((x) => x.id === tc.gid); if (!g) return { err: 'geste absent' };
  const cs = (G.contacts || []).filter((c) => c.gid === g.id && c.role === 'principal'), c = cs[tc.k]; if (!c) return { err: 'contact absent' };
  const e = r3d.players.get(g.pid), P3 = e.p3, flip = r3d.flip(), fr = 1 / 60, BR = r3d.ball.geometry.parameters.radius, L = 105, W = 68, V3 = P3.root.position.constructor;
  const engAt = (id, t) => { const S = D6.snaps; let i = S.length - 1; while (i > 0 && S[i].t > t) i--; return S[i]?.st?.get(id) || null; };
  const snapAfter = (t) => { const S = D6.snaps; let i = 0; while (i < S.length - 1 && S[i].t < t) i++; return S[i]; };
  const toe = (i) => P3.legs[i].ankle.localToWorld(new V3(0.1, -0.05, 0));
  const f4 = (a) => (a == null ? null : +(+a).toFixed(4)), vv = (q) => [f4(q.x), f4(q.y), f4(q.z)];
  const qs = () => P3.legs.map((l) => [l.hip.rotation.x, l.hip.rotation.y, l.hip.rotation.z, l.knee.rotation.z].map(f4));
  const wb = (b) => { const [x, z] = r3d.toWorld(b.x / L, b.y / W, flip); return new V3(x, BR + Math.max(0, b.z - 0.11), z); };
  if (!D6.snaps.length || D6.snaps[0].t > g.t0 - 0.35) return { err: 'hors historique' };
  const restore = r3d.probeFresh(e), dur = g.anim?.dur || 0.5, endE = g.end ?? null, tEnd = Math.max(endE ?? g.t0 + dur, g.t0 + dur);
  const rows = []; let best = null, prevT2 = null;
  for (let t = g.t0 - 0.3; t <= tEnd + 0.4; t += fr) {
    if (!D6.sample('contrat', t)) break; const p = D6.disp.get(g.pid); if (!p) break; const B = D6.ballN;
    const [x, z] = r3d.toWorld(p.x, p.y, flip); P3.root.position.set(x, 0, z);
    P3.pose(p, flip, { dt: fr, clock: t, energy: engAt(g.pid, t)?.energy, ballAng: Math.atan2((B.y - p.y) * W, (B.x - p.x) * L) }); P3.smoothPose(fr);
    P3.root.updateMatrixWorld(true);
    const near = Math.abs(t - c.t) <= (tc.win || 0.1), T0 = [toe(0), toe(1)], Q0 = qs();
    if (near) P3._ikTr = [];
    if (p._ik) r3d.applyIK(e, p, flip, B);
    const tr = P3._ikTr; P3._ikTr = null;
    P3.root.updateMatrixWorld(true); const T1 = [toe(0), toe(1)], Q1 = qs();
    r3d.antiPen(e, p, flip, B); P3.root.updateMatrixWorld(true); const T2 = [toe(0), toe(1)], Q2 = qs();
    const [bx, bz] = r3d.toWorld(B.x, B.y, flip), C = new V3(bx, BR + B.h * 26, bz);
    const df = Math.min(T2[0].distanceTo(C), T2[1].distanceTo(C)) - BR;
    const jump = prevT2 ? Math.max(T2[0].distanceTo(prevT2[0]), T2[1].distanceTo(prevT2[1])) : 0; prevT2 = T2;
    if (!near) continue;
    const k = p._ik, row = { rel: f4(t - g.t0), dtC: f4(t - c.t), df: f4(df), jump: f4(jump), ball: vv(C), q0: Q0, q1: Q1, q2: Q2 };
    if (k) {
      const lg = k.legUsed, Cc = k.at ? wb(k.at) : C.clone();
      row.ik = { w: f4(k.w), dtc: f4(k.dtc), reach: k.reach || null, lunge: f4(k.lunge), stretch: !!k.stretch, unstick: !!k.unstick, leg: lg ?? null, gid: k.gid ?? null, part: k.part || null, at: k.at ? [f4(k.at.x), f4(k.at.y), f4(k.at.z)] : null };
      row.tgtOff = f4(Cc.distanceTo(C)); row.tgt = vv(Cc);
      if (lg != null) {
        const Lg = P3.legs[lg], hip = Lg.hip.getWorldPosition(new V3());
        row.hipBallC = f4(Cc.distanceTo(hip) - BR); row.hipBallDisp = f4(C.distanceTo(hip) - BR); row.legLen = f4(P3._legLen);
        const kz = Lg.knee.rotation.z; Lg.knee.rotation.z = 0; P3.root.updateMatrixWorld(true); row.reachTrue = f4(toe(lg).distanceTo(hip)); Lg.knee.rotation.z = kz; P3.root.updateMatrixWorld(true);
        row.e0c = f4(T0[lg].distanceTo(Cc) - BR); row.e1c = f4(T1[lg].distanceTo(Cc) - BR); row.e1 = f4(T1[lg].distanceTo(C) - BR); row.e2 = f4(T2[lg].distanceTo(C) - BR);
        row.ankle = [Lg.ankle.rotation.x, Lg.ankle.rotation.y, Lg.ankle.rotation.z].map(f4); row.hip = vv(hip);
      }
    }
    row.it = tr; const bE = D6.ballAt(c.t), sA = snapAfter(c.t + 1e-6), sB = snapAfter(c.t - 0.05);
    row.ballEngAtC = bE ? [f4(bE.x), f4(bE.y), f4(bE.z)] : null; row.ballEngAtT = (() => { const b = D6.ballAt(t); return b ? [f4(b.x), f4(b.y), f4(b.z)] : null; })();
    row.vAfter = sA ? f4(Math.hypot(sA.b.vx, sA.b.vy)) : null; row.vBefore = sB ? f4(Math.hypot(sB.b.vx, sB.b.vy)) : null;
    rows.push(row);
    if (Math.abs(t - c.t) <= fr / 2 + 1e-6 && (!best || df < best.df)) best = row;
  }
  restore();
  const b = best || {};
  return { gid: g.id, pid: g.pid, move: g.src, t0: f4(g.t0), tc: f4(c.t - g.t0), tcAbs: f4(c.t), k: tc.k, nC: cs.length, rows,
    resume: { df: b.df, dtC: b.dtC, reach: b.ik?.reach, w: b.ik?.w, dtc: b.ik?.dtc, tgtOff: b.tgtOff, e0c: b.e0c, e1c: b.e1c, e1: b.e1, hipBallC: b.hipBallC, legLen: b.legLen, reachTrue: b.reachTrue, vAfter: b.vAfter, vBefore: b.vBefore, q1: b.q1 && b.ik?.leg != null ? b.q1[b.ik.leg] : null, nIt: b.it?.length } };
};

const SEEDN = +(process.env.SEED || 0), CC = (process.env.CC || '').split(',').filter(Boolean).map((s) => { const [gid, k] = s.split(":"); return { gid: +gid, k: +(k || 0), win: +(process.env.WIN || 0.1) }; });
(async () => {
  const srv = await serve();
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 5 landscape'] });
  await ctx.addInitScript(() => { try { localStorage.setItem('cdp-tuto', JSON.stringify({ done: true })); } catch {} });
  await ctx.route(/wikipedia\.org|wikimedia\.org|flagcdn/, (r) => r.abort());
  if (process.env.SEED) await ctx.addInitScript((seed) => { const realNow = Date.now.bind(Date); window.__freezeNow = true; Date.now = () => (window.__freezeNow ? 1767225600000 + seed * 1000 : realNow()); let a = seed >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, +process.env.SEED);
  await ctx.addInitScript((src) => { window.__CCASE = src; }, CCASE.toString());
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.error('ERREUR PAGE :', e.message));
  const out = { seed: SEEDN, cases: [] };
  try {
    await page.goto(`http://localhost:${srv.address().port}/?backend=local`);
    await page.click('[data-act=amode][data-v=signup]');
    await page.fill('input[name=username]', 'Sonde'); await page.fill('input[name=email]', 'sonde@exemple.fr'); await page.fill('input[name=password]', 'motdepasse');
    await page.click('[data-act=asubmit]');
    await page.click('[data-act=new][data-v="1"]');
    await page.waitForSelector('.sheet [data-act=go]', { timeout: 60000 }); await page.click('.sheet [data-act=go]');
    await page.waitForSelector('[data-act=div][data-v="5"]'); await page.click('[data-act=div][data-v="5"]');
    await page.click('.club-card >> nth=3'); await page.click('.sheet [data-act=take]');
    await page.waitForSelector('.sheet #c-fn'); await page.fill('.sheet #c-fn', 'Coach'); await page.fill('.sheet #c-ln', 'Sonde');
    for (let i = 0; i < 8 && !(await page.isVisible('.sheet [data-act=ok]')); i++) await page.click('.sheet [data-act=next]');
    await page.click('.sheet [data-act=ok]');
    await page.waitForSelector('[data-act=psmeeting]'); await page.click('[data-act=psmeeting]');
    await page.click('.sheet [data-act=ch][data-v=accept]'); await page.click('.sheet [data-act=ok]');
    await page.click('[data-act=pscamp][data-v=alps]'); await page.click('[data-act=psint][data-v=hard]');
    for (let i = 0; i < 12 && !(await page.isEnabled('[data-act=psstart]')); i++) await page.click('[data-act=psday][data-v="3"]');
    await page.click('[data-act=psstart]');
    await page.waitForSelector('[data-act=play], [data-act=simulate]');
    if (!(await page.$('[data-act=play]'))) { await page.click('[data-act=simulate] >> nth=0'); await page.waitForSelector('.sheet [data-act=close]', { timeout: 30000 }); await page.click('.sheet [data-act=close]'); }
    await page.waitForSelector('[data-act=play]'); await page.click('[data-act=play]'); await page.click('[data-act=go]');
    await page.waitForFunction(() => window.__view?.live?.m?.phase === 'live', null, { timeout: 60000 });
    await page.evaluate(() => { window.__view.hlWant = () => true; });
    await page.waitForTimeout(4000);   // chargement terminé, jeu lancé
    await page.waitForFunction(() => !!window.__view?.r3d?.probeAir, null, { timeout: 120000 });   // (vue 3D prête)
    await page.evaluate(() => { window.__freezeNow = false; });   // (horloge rendue au jeu une fois le match lancé)
    await page.evaluate(() => { const v = window.__view; v.disp6.extra = 40; v.disp6.probeSt = true; v.TS = 20; v.opts.replays = false; v.replayPlan = null; });
    await page.evaluate(() => { const G = window.__view.live.gest; G.keep = 400; });
    let todo = CC.slice();
    while (todo.length) {
      await page.waitForTimeout(1000);
      for (const sel of ['.sheet [data-act=talk] >> nth=1', '.sheet [data-act=resume]', '.sheet [data-act=ok]']) if (await page.isVisible(sel.split(' >> ')[0]).catch(() => false)) await page.click(sel).catch(() => {});
      const st = await page.evaluate((ids) => { const v = window.__view; if (!v.paused) v.TS = 20; const G = v.live.gest; return { now: v.live.now, ph: v.m.phase, ready: ids.filter((id) => { const g = G.gestures.find((x) => x.id === id); return g && v.live.now >= (g.end ?? g.t0 + (g.anim?.dur || 0.5)) + 1.2; }) }; }, todo.map((x) => x.gid));
      if (st.ph === 'ft' || st.ph === 'done') { console.log('fin du match avant', todo.map((x) => x.gid)); break; }
      for (const tc of todo.filter((x) => st.ready.includes(x.gid))) {
        const r = await page.evaluate((tc) => (0, eval)('(' + window.__CCASE + ')')(window.__view, tc), tc).catch((e) => ({ err: e.message }));
        out.cases.push(r); console.log(JSON.stringify({ gid: tc.gid, k: tc.k, resume: r && r.resume, err: r && r.err }));
      }
      todo = todo.filter((x) => !st.ready.includes(x.gid));
    }
  } catch (e) { console.error('Échec :', e.message); process.exitCode = 1; }
  if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(out));
  await browser.close(); srv.close();
})();
