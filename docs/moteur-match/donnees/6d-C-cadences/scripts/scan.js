// balayage serré des décalages : pénétrations et sauts, 30 images/s (32 décalages) et 60 images/s (16 décalages), pas 1/960 s
const { chromium } = require('playwright'); const fs = require('fs'); const { PATCH } = require('./patch.js'), { TR } = require('./grille.js');
(async () => { await Promise.all(['21', '22', '24'].map(async (s) => { const b = await chromium.connectOverCDP('http://127.0.0.1:93' + s), pg = b.contexts()[0].pages()[0]; pg.setDefaultTimeout(0); const o = [];
  for (const v of ['ancien', 'nouveau']) { await pg.evaluate(PATCH, v); for (const [fr, n] of [[30, 32], [60, 16]]) for (let k = 0; k < n; k++) for (const x of await pg.evaluate(TR, { fr, phase: k / 960 + 0.0004 })) {
    const own = x.rows.find((r) => r.ik?.own), pen = x.rows.filter((r) => Math.min(...r.d2) < -0.01).map((r) => ({ t: r.t, d: Math.min(...r.d2), leg: r.d2[0] < r.d2[1] ? 0 : 1, w: r.ik?.w, dtc: r.ik?.dtc, rel: r.ik?.rel, ap: r.ap || null, q: r.q2 }));
    o.push({ v, fr, k, gid: x.gid, move: x.move, pid: x.pid, leg: own?.ik.leg ?? null, n: x.rows.length, pen, j: Math.max(...x.rows.filter((r) => x.cs.some((c) => Math.abs(r.t - c.t) <= 0.13)).map((r) => Math.max(...r.j)), 0) }); } }
  await pg.evaluate(PATCH, 'page'); fs.writeFileSync(`${__dirname}/scan_${s}.json`, JSON.stringify(o)); })); console.log('fini'); process.exit(0); })();
