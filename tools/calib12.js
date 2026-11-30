/* Étalonnage : rapport de puissance (équipe / ennemis) au-delà duquel le combat auto est gagné (vrais combats du moteur).
   node tools/calib12.js  (serveur local :8765) */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto(process.env.URL || 'http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 });
  const out = await p.evaluate(async () => {
    G.dialog = async () => {}; G.S.tuto.battle = 1; G.S.tuto.ult = 1; G.S.settings.auto = 1; G.speedMul = 60; G._testPace = 1; G.NO_ULT = false;
    const team = ['zboub', 'popaul', 'kiki', 'zizi']; team.forEach(s => G.addCreature(s));
    const set = (lvl, evo) => team.forEach(s => { const e = G.S.coll[s]; e.lvl = lvl; e.evo = evo; e.stage = evo - 1; e.items = {}; e.train = {}; e.asc = 0; });
    const foeBP = (n) => G.gouffreFoes(n).map(G.foeInfo).reduce((a, f) => a + f.bp, 0);
    const win = async (n) => { let w = 0; for (let t = 0; t < 3; t++) { const r = await G.sideBattle(team, G.gouffreFoes(n), { kind: 'combat', biome: 0 }); if (r.win) w++; if (w >= 2 || t - w >= 1) break; } return w >= 2; };
    const res = [];
    for (const [lvl, evo] of [[10, 1], [20, 1], [30, 2], [40, 3], [50, 4], [80, 5], [100, 5], [150, 6], [200, 7]]) {
      set(lvl, evo);
      let lo = 1, hi = 1200; while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (mid % 10 === 0) { /* éviter les boss pour l'étalonnage */ } if (await win(mid % 10 === 0 ? mid + 1 : mid)) lo = mid; else hi = mid - 1; }
      const tb = G.teamBP(team), fb = foeBP(lo % 10 === 0 ? lo + 1 : lo);
      res.push({ lvl, evo, floor: lo, teamBP: tb, foeBP: fb, ratio: +(tb / fb).toFixed(2) });
    }
    document.querySelectorAll('.modal-wrap').forEach(m => m.remove());
    return res;
  });
  console.table(out);
  await b.close();
})();
