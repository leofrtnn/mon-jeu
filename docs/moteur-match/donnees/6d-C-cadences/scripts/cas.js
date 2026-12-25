// node cas.js <graine> <geste> <ips> <decalages en s, ...> : trace détaillée d'un geste, deux versions
const { chromium } = require('playwright'); const fs = require('fs'); const { PATCH } = require('./patch.js'), { TR } = require('./grille.js'); const [s, gid, fr, ph] = process.argv.slice(2);
(async () => { const b = await chromium.connectOverCDP('http://127.0.0.1:93' + s), pg = b.contexts()[0].pages()[0]; const o = [];
  for (const v of ['ancien', 'nouveau']) { await pg.evaluate(PATCH, v); for (const p of ph.split(',').map(Number)) o.push({ v, fr: +fr, phase: p, ...(await pg.evaluate(TR, { fr: +fr, phase: p, only: [+gid] }))[0] }); }
  await pg.evaluate(PATCH, 'page'); fs.writeFileSync(`${__dirname}/cas_${s}_${gid}_${fr}.json`, JSON.stringify(o)); process.exit(0); })();
