/**
 * Trace image par image de la pose affichée d'un joueur autour d'instants moteur donnés (complément 6d-C,
 * vérification des sauts de jambe). Outil de mesure seulement, sans effet sur le jeu ni sur le moteur.
 * Indépendant de la version de l'affichage : n'utilise que des fonctions présentes depuis 6d-B (DisplayBuffer
 * sample, pose, smoothPose, applyAir, applyIK, antiPen), et la même chaîne de calcul que la sonde des gestes
 * techniques : pose + lissage, cinématique inverse, anti-pénétration, au pas de 1/60 s.
 * Usage : SEED=n JT="pid:t0[:geste],…" [RESET=fresh|keys] [JSON=fichier] node tools/bench/jump-trace.cjs
 *   pid : joueur ; t0 : début du geste technique (temps moteur, s) ; la trace couvre t0 − 1,0 s à t0 + 1,3 s,
 *   les 0,7 premières secondes servant de mise en route (non retenues). RESET=keys (défaut) : état persistant du
 *   squelette effacé avant la trace (mêmes clés que la sonde) ; RESET=fresh : remise à zéro de la sonde
 *   (probeFresh, absente de 6d-B). FROM=x (s, défaut −1,0) : départ du rejeu à t0 + x (sensibilité à l'état de
 *   départ ; −0,3 reproduit le départ de la sonde des gestes techniques).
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

const SEEDN = +(process.env.SEED || 0), JT = (process.env.JT || '').split(',').filter(Boolean).map((s) => { const [pid, t0, gid] = s.split(':'); return { pid: +pid, t0: +t0, gid: gid ? +gid : null }; });
(async () => {
  const srv = await serve();
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 5 landscape'] });
  await ctx.addInitScript(() => { try { localStorage.setItem('cdp-tuto', JSON.stringify({ done: true })); } catch {} });
  await ctx.route(/wikipedia\.org|wikimedia\.org|flagcdn/, (r) => r.abort());
  if (process.env.SEED) await ctx.addInitScript((seed) => { const realNow = Date.now.bind(Date); window.__freezeNow = true; Date.now = () => (window.__freezeNow ? 1767225600000 + seed * 1000 : realNow()); let a = seed >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, +process.env.SEED);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.error('ERREUR PAGE :', e.message));
  const out = { seed: SEEDN, reset: process.env.RESET || 'keys', from: +(process.env.FROM || -1.0), targets: [] };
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
    const todo = [...JT].sort((a, b) => a.t0 - b.t0);
    while (todo.length) {
      await page.waitForTimeout(1000);
      for (const sel of ['.sheet [data-act=talk] >> nth=1', '.sheet [data-act=resume]', '.sheet [data-act=ok]']) if (await page.isVisible(sel.split(' >> ')[0]).catch(() => false)) await page.click(sel).catch(() => {});
      const st = await page.evaluate(() => { const v = window.__view; if (!v.paused) v.TS = 20; return { now: v.live.now, ph: v.m.phase }; });
      if (st.ph === 'ft' || st.ph === 'done') { console.log('fin du match avant', todo.map((x) => x.pid)); break; }
      while (todo.length && st.now >= todo[0].t0 + 1.8) {
        const tg = todo.shift();
        const r = await page.evaluate(([tg, RESET, FROM]) => {
          const v = window.__view, r3d = v.r3d, D6 = v.disp6, G = v.live.gest, THREE = r3d.constructor.THREE || window.THREE;
          const e = r3d.players.get(tg.pid); if (!e) return { err: 'joueur absent' };
          const P3 = e.p3, flip = r3d.flip(), fr = 1 / 60, BR = r3d.ball.geometry.parameters.radius;   // (rayon du ballon affiché, comme BALL_R)
          const W = 68, L = 105;   // (dimensions du terrain : seulement pour l'angle du ballon, comme la sonde)
          // Geste technique du moteur le plus proche de t0 pour ce joueur (vérifie « même geste, même instant »).
          let g = null; for (const x of G.gestures) if (x.pid === tg.pid && x.kind === 'geste technique' && Math.abs(x.t0 - tg.t0) < 0.02 && (!g || Math.abs(x.t0 - tg.t0) < Math.abs(g.t0 - tg.t0))) g = x;
          const t0 = g ? g.t0 : tg.t0;
          if (D6.snaps.length < 2 || D6.snaps[0].t > t0 + FROM - 0.05) return { err: 'hors historique', first: D6.snaps[0]?.t, now: v.live.now };
          // Sauvegarde de l'état du squelette (rendu ensuite à l'affichage).
          const KP = ['_sm', '_acc', '_pf', '_turn', '_tph', '_kMax', '_kPrev', '_skMax', '_skPrev', '_slideMax', '_slidePrev', '_fallMax', '_fallPrev', '_flOn', '_flTr', '_legLen', '_armLen'];
          const KE = ['_ikLeg', '_flY', '_thBall', '_thInfo', '_thPosture', '_thHL', '_thYaw', '_thPrev', '_thTurn', '_thDropEnd', '_gkLast', '_gkO', '_hold', '_heldPos', '_apPrev'];
          let restore;
          if (RESET === 'fresh' && r3d.probeFresh) restore = r3d.probeFresh(e);
          else {
            const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
            const sp = KP.map((k) => [k, has(P3, k), Array.isArray(P3[k]) ? P3[k].slice() : P3[k]]), se = KE.map((k) => [k, has(e, k), e[k]]);
            const R = P3.root, pos = R.position.clone(), rot = R.rotation.clone(), by = P3.body.position.y;
            const JT = [...P3.legs.flatMap((l) => [l.hip, l.knee, l.ankle])], jr = JT.map((o) => o.rotation.clone());
            for (const k of KP) delete P3[k]; for (const k of KE) delete e[k];
            restore = () => { JT.forEach((o, i) => o.rotation.copy(jr[i])); for (const [k, h, x] of sp) { if (h) P3[k] = x; else delete P3[k]; } for (const [k, h, x] of se) { if (h) e[k] = x; else delete e[k]; } R.position.copy(pos); R.rotation.copy(rot); P3.body.position.y = by; R.updateMatrixWorld(true); };
          }
          const V3 = P3.root.position.constructor;
          const toe = (i) => P3.legs[i].ankle.localToWorld(new V3(0.1, -0.05, 0));
          const engAt = (id, t) => { const S = D6.snaps; let i = S.length - 1; while (i > 0 && S[i].t > t) i--; return S[i]?.st?.get(id) || null; };
          const rows = []; let prev = null;
          for (let t = t0 + FROM; t <= t0 + 1.3; t += fr) {   // (départ du rejeu : FROM, −1,0 s par défaut)
            if (!D6.sample('contrat', t)) break; const p = D6.disp.get(tg.pid); if (!p) break; const B = D6.ballN;
            const [x, z] = r3d.toWorld(p.x, p.y, flip); P3.root.position.set(x, 0, z);
            P3.pose(p, flip, { dt: fr, clock: t, energy: engAt(tg.pid, t)?.energy, ballAng: Math.atan2((B.y - p.y) * W, (B.x - p.x) * L) }); P3.smoothPose(fr);
            P3.root.updateMatrixWorld(true); const T0 = [toe(0), toe(1)], Q0 = P3.legs.map((l) => [l.hip.rotation.x, l.hip.rotation.y, l.hip.rotation.z, l.knee.rotation.z]);
            if (p._air && r3d.applyAir) r3d.applyAir(e, p, flip, B);
            if (p._ik) r3d.applyIK(e, p, flip, B);
            P3.root.updateMatrixWorld(true); const T1 = [toe(0), toe(1)], Q1 = P3.legs.map((l) => [l.hip.rotation.x, l.hip.rotation.y, l.hip.rotation.z, l.knee.rotation.z]);
            r3d.antiPen(e, p, flip, B);
            P3.root.updateMatrixWorld(true); const T2 = [toe(0), toe(1)], Q2 = P3.legs.map((l) => [l.hip.rotation.x, l.hip.rotation.y, l.hip.rotation.z, l.knee.rotation.z]);
            const [bx, bz] = r3d.toWorld(B.x, B.y, flip), C = new V3(bx, BR + B.h * 26, bz);
            const rel = t - t0;
            if (rel >= Math.max(-0.35, FROM) - 1e-9) {
              const f = (a) => +a.toFixed(4), vv = (q) => [f(q.x), f(q.y), f(q.z)];
              const jump = prev ? [0, 1].map((i) => f(T2[i].distanceTo(prev[i]))) : null;
              rows.push({ rel: f(rel), t: +t.toFixed(4), skillT: +(p.skillT || 0).toFixed(3), skill: p.skill || null, ik: p._ik ? { w: +(p._ik.w || 0).toFixed(3), gid: p._ik.gid ?? null, part: p._ik.part || null, reach: p._ik.reach || null } : null,
                eng: [f(p.x), f(p.y), f(B.x), f(B.y), f(B.h)], root: vv(P3.root.position), ball: vv(C),
                toe: [T0, T1, T2].map((T) => T.map(vv)), q: [Q0, Q1, Q2].map((Q) => Q.map((a) => a.map(f))),
                df: [0, 1].map((i) => f(T2[i].distanceTo(C) - BR)), jump });
            }
            prev = T2;
          }
          restore();
          return { BR, pid: tg.pid, t0: +t0.toFixed(6), t0given: tg.t0, gid: g?.id ?? null, move: g?.src ?? null, gEnd: g?.end ?? null, dur: g?.anim?.dur ?? null, rows };
        }, [tg, process.env.RESET || 'keys', +(process.env.FROM || -1.0)]);
        out.targets.push(r);
        const J = (r.rows || []).filter((x) => x.jump && Math.max(...x.jump) > 0.5);
        console.log(`joueur ${tg.pid} t0 ${r.t0} geste ${r.gid} ${r.move} : ${r.err || (r.rows.length + ' images ; sauts > 0,5 m : ' + J.map((x) => x.rel.toFixed(3) + ' (' + Math.max(...x.jump).toFixed(2) + ' m)').join(', '))}`);
      }
    }
    out.version = await page.evaluate(() => window.__APP_VERSION__ || document.querySelector('meta[name=version]')?.content || null).catch(() => null);
  } catch (e) { console.error('Échec :', e.message); process.exitCode = 1; }
  if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(out));
  await browser.close(); srv.close();
})();
