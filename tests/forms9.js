/* Planche des 5 formes de chaque Zob (contrôle visuel) + écrans V9.
   Usage : node tests/forms9.js <dossier> */
const { chromium, devices } = require('playwright');
const out = process.argv[2] || '.';
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 900, height: 1300 }, deviceScaleFactor: 1 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 });
  const pages = await p.evaluate(() => Object.keys(G.KITS).filter(s => G.SPECIES[s]));
  for (let k = 0; k < pages.length; k += 8) {
    await p.evaluate((ids) => {
      document.body.innerHTML = `<div style="background:#2a1d4a;color:#fff;font:14px sans-serif;padding:8px">${ids.map(s => `<div style="display:flex;align-items:flex-end;gap:6px;margin-bottom:6px;border-bottom:1px solid #fff3"><b style="width:110px">${s}</b>${[0, 1, 2, 3, 4, 5, 6].map(f => `<div style="width:118px;text-align:center"><div style="height:150px">${G.speciesSVG(s, f)}</div><small>${G.formName(s, f)}</small></div>`).join('')}</div>`).join('')}</div>`;
      document.querySelectorAll('svg').forEach(s => { s.style.height = '100%'; });
    }, pages.slice(k, k + 8));
    await p.screenshot({ path: `${out}/forms-${String(k / 8 + 1).padStart(2, '0')}.png`, fullPage: true });
    await p.reload(); await p.waitForSelector('.title-screen', { timeout: 20000 });
  }
  console.log('planches :', Math.ceil(pages.length / 8), 'erreurs :', errs.length ? errs.slice(0, 3) : 'aucune');
  await b.close();
})();
