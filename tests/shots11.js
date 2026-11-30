/* Captures des écrans V11 (contrôle visuel) — node tests/shots11.js <dossier> [largeur hauteur] */
const { chromium, devices } = require('playwright');
const out = process.argv[2] || '.';
const W = +(process.argv[3] || 0), H = +(process.argv[4] || 0);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(W ? { viewport: { width: W, height: H }, deviceScaleFactor: 1 } : { ...devices['iPhone 13'], deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.env.URL || 'http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 });
  await p.evaluate(() => {
    G.dialog = async () => {}; G.dailyShownThisSession = true; G.S.tuto.battle = 1; G.S.tuto.ult = 1; G.S.starter = true;
    ['zboub', 'popaul', 'kiki', 'zizi', 'zgeg', 'boutdchou'].forEach((s, i) => { if (!G.S.coll[s]) G.addCreature(s, { lvl: 30 }); const e = G.S.coll[s]; e.evo = i + 1; e.stage = i; e.lvl = [20, 30, 40, 50, 100, 200][i]; });
    G.S.team = ['zgeg', 'boutdchou', 'zizi', 'kiki'];
    ['casque', 'cravate', 'hache', 'couronne', 'excalibite', 'baguette', 'slipneant'].forEach(id => { try { G.giveItem(id); } catch (e) { } });
    G.grantChest({ cristal: 7, bulbiz2: 2, bulbiz3: 1 }); G.S.eggs.mystere = 2; G.gouffreState().lvl = +(window.__fl || 23);
  });
  const shots = [['home', () => G.home()], ['pets', () => G.petsScreen()], ['bag', () => G.bagGrid()], ['shop', () => G.shopScreen()], ['hatch', () => G.hatchScreen()], ['fiche', () => G.creatureScreen('zgeg')], ['gouffre', () => G.gouffreScreen()], ['equipe', () => G.gouffreFight(G.home)], ['training', () => G.trainingScreen()], ['settings', () => G.settings3()], ['dboss', () => G.dailyBossScreen()]];
  for (const [n, f] of shots) { await p.evaluate(f); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${n}.png` }); }
  await p.evaluate(() => { G.S.settings.auto = 0; G._chainOn = false; G.gouffreRun(G.S.team, G.home); });
  await p.waitForTimeout(3500); await p.screenshot({ path: `${out}/combat.png` });
  console.log('erreurs :', errs.length ? errs.slice(0, 4) : 'aucune');
  await b.close();
})();
