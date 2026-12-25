// node cas.js : pour chacun des six cas (et 6166), tous les décalages du balayage aux trois cadences, avant et après, mêmes instants du moteur
const { chromium } = require('playwright'); const fs = require('fs'), zlib = require('zlib'); const { PATCH } = require('./patch.js'), { TR } = require('./grille.js');
const C = { 21: [6745, 6750, 6166], 22: [2555], 24: [1269, 7552, 382] };
(async () => { for (const s of Object.keys(C)) { const b = await chromium.connectOverCDP('http://127.0.0.1:93' + s), pg = b.contexts()[0].pages()[0], o = [];
  for (const v of ['ancien', 'nouveau8']) { await pg.evaluate(PATCH, v); for (const [fr, n] of [[30, 32], [60, 16], [120, 8], [480, 2]]) for (let k = 0; k < n; k++) for (const x of await pg.evaluate(TR, { fr, phase: k / 960 + 0.0004, only: C[s] })) o.push({ v: v === 'ancien' ? 'd7c5039' : '8b66fb2', fr, k, ...x }); }
  await pg.evaluate(PATCH, 'page'); fs.writeFileSync(`${__dirname}/cas_${s}.json.gz`, zlib.gzipSync(JSON.stringify(o))); } process.exit(0); })();
