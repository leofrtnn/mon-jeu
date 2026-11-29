/* Vérifie le kit de chaque Zob : 3 compétences uniques + passif, chaque compétence utilisée en vrai combat, aucune erreur.
   Usage : node tests/kits.js */
const { chromium } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/index.html';
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' | ' + ((e.stack || '').split('\n')[1] || '')));
  await p.goto(URL); await p.waitForSelector('.title-screen', { timeout: 20000 });
  const res = await p.evaluate(async () => {
    G.dialog = async () => {}; G.S.tuto = Object.assign(G.S.tuto || {}, { battle: 1, ult: 1 }); G.S.settings.auto = 1; G.speedMul = 40; G._testPace = 1;
    const out = { kits: 0, unique: true, missing: [], unused: {}, sims: 0 };
    const ids = Object.keys(G.KITS).filter(s => G.SPECIES[s]);
    const seen = new Set();
    for (const sid of ids) {
      const sp = G.SPECIES[sid]; out.kits++;
      if (sp.sk.length !== 3 || !G.PASSIVES[sp.ps]) out.missing.push(sid);
      sp.sk.forEach(k => { if (seen.has(G.SKILLS[k].n + G.SKILLS[k].d)) out.unique = false; seen.add(G.SKILLS[k].n + G.SKILLS[k].d); });
    }
    const used = {};
    const jr = G.jr; G.jr = function (h, c) { if (c === 'act') { const m = h.match(/skname">([^<]+)</); if (m) used[m[1].replace(/&#39;/g, "'").replace(/&#x27;/g, "'")] = 1; } return jr.apply(this, arguments); };
    for (const sid of ids) {
      if (!G.S.coll[sid]) G.addCreature(sid, { lvl: 30 }); const e = G.S.coll[sid]; e.lvl = 30; e.evo = 3;
      const mates = ['zboub', 'kiki', 'popaul', 'zizi', 'bigorneau'].filter(x => x !== sid).slice(0, 3);
      mates.forEach(m => { if (!G.S.coll[m]) G.addCreature(m, { lvl: 30 }); G.S.coll[m].lvl = 30; });
      for (let r = 0; r < 2; r++) {
        const foes = G.gouffreFoes(r ? 20 : 26);
        await G.sideBattle([sid, ...mates], foes, { title: 'Kit ' + sid });
        document.querySelectorAll('.modal-wrap').forEach(m => m.remove());
        out.sims++;
      }
      const miss = G.SPECIES[sid].sk.map(k => G.SKILLS[k].n).filter(n => !used[n]);
      if (miss.length) out.unused[sid] = miss;
    }
    return out;
  });
  console.log(`${res.kits} kits · compétences uniques : ${res.unique ? 'oui' : 'NON'} · kits incomplets : ${res.missing.join(', ') || 'aucun'} · ${res.sims} combats`);
  console.log('Compétences jamais utilisées en 2 combats :', JSON.stringify(res.unused));
  console.log('Erreurs JS :', errs.length ? [...new Set(errs)].slice(0, 8) : 'aucune');
  await b.close(); process.exit(errs.length || res.missing.length || !res.unique ? 1 : 0);
})();
