// tous les gestes, 480 images/s (limite continue), ancien et nouveau
const { chromium } = require('playwright'); const fs = require('fs'), zlib = require('zlib'); const { PATCH } = require('./patch.js'), { TR } = require('./grille.js');
(async () => { await Promise.all(['21', '22', '24'].map(async (s) => { const b = await chromium.connectOverCDP('http://127.0.0.1:93' + s), pg = b.contexts()[0].pages()[0]; pg.setDefaultTimeout(0); const o = {};
  for (const v of ['ancien', 'nouveau']) { await pg.evaluate(PATCH, v); o[v] = await pg.evaluate(TR, { fr: 480, phase: 0.0004 }); } await pg.evaluate(PATCH, 'page'); fs.writeFileSync(`${__dirname}/fin_${s}.json.gz`, zlib.gzipSync(JSON.stringify(o))); })); process.exit(0); })();
