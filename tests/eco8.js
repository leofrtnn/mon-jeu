/* Économie V8 : coûts (niveaux, évolution, ascension, objets) face aux gains quotidiens réalistes.
   Usage : node tests/eco8.js  (serveur local :8765) */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 });
  const r = await p.evaluate(() => {
    const out = {};
    const jusTo = (a, z) => { let t = 0; for (let l = a; l < z; l++) t += G.xpNeed(l); return t; };
    out.levels = [[1, 20], [20, 35], [35, 50], [50, 65], [65, 80]].map(([a, z]) => ({ de: a, a: z, jus: jusTo(a, z) }));
    out.evo = [1, 2, 3, 4].map(s => ({ stade: s, req: G.EVO_REQ[s] }));
    out.ascNeed = [0, 1, 2, 3, 4].map(a => G.ascNeed ? G.ascNeed(a) : null);
    const it = { id: 'casque', lv: 0 }; out.itemLv = [0, 4, 9, 14, 19].map(lv => ({ niv: lv + 1, ore: G.itemLvCost(Object.assign({}, it, { lv })) }));
    out.recycle = ['C', 'R', 'E', 'L'].map(rr => G.recycleValue({ id: Object.keys(G.ITEMS).find(k => G.ITEMS[k].r === rr), lv: 0 }));
    // gains d'une journée type (milieu de partie : niveau moyen 40, palier du boss quotidien 6, étage 60)
    G.S.stats.floorsCleared = 60; G.S.stats.bosses = 6; G.S.stats.dbossWins = 10;
    const chest = G.chestRates();
    const xpKey = G.ECO.xpTrain(40, 1), bossKey = Object.assign(G.ECO.bossDung(40, 1), { jus: Math.round(G.ECO.xpTrain(40, 1) * 0.6) });
    const day = { jus: chest.jus + 6 * xpKey + 4 * bossKey.jus, ore: chest.ore + 4 * bossKey.ore, cristal: chest.cristal + 4 * bossKey.cristal, eclat: chest.eclat + 1, gems: chest.gems + 5 * 50 };
    const t4 = G.db6Tranche ? null : null;
    out.chest = chest; out.xpKey = xpKey; out.bossKey = bossKey; out.day = day;
    out.gouffreBoss = [10, 50, 100].map(n => ({ n, rw: G.gouffreRewards(n) }));
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  await b.close();
})();
