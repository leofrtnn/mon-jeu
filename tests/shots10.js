/* Captures des écrans V10 (contrôle visuel) — node tests/shots10.js <dossier> [largeur hauteur] */
const { chromium, devices } = require('playwright');
const out = process.argv[2] || '.';
const W = +(process.argv[3] || 0), H = +(process.argv[4] || 0);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(W ? { viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true } : { ...devices['iPhone 13'], deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.env.URL || 'http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 });
  await p.evaluate(() => {
    G.dialog = async () => {}; G.dailyShownThisSession = true; G.S.tuto.battle = 1;
    ['zboub', 'popaul', 'kiki', 'zizi', 'lavazob', 'glandalf'].forEach(s => { if (!G.S.coll[s]) G.addCreature(s, { lvl: 30 }); });
    G.S.team = ['zboub', 'popaul', 'kiki', 'zizi'];
    ['casque', 'cravate', 'hache', 'bottes', 'couronne', 'excalibite', 'septlieues', 'baguette', 'bouclieroyal'].forEach(id => { try { G.giveItem(id); } catch (e) { } });
    G.grantChest({ cristal: 7, bulbiz2: 2, bulbiz3: 1, bulbiz4: 0 }); G.S.eggs.mystere = 2;
    const e = G.S.coll.lavazob; e.evo = 7; e.stage = 6; e.lvl = 200;
  });
  const shots = [['home', () => G.home()], ['bag', () => G.bagGrid()], ['hatch', () => G.hatchScreen()], ['fiche', () => G.creatureScreen('popaul')], ['evo', () => G.evolveModal('popaul')], ['evo-max', () => G.evolveModal('lavazob')], ['equipe', () => G.gouffreFight(G.home)]];
  for (const [n, f] of shots) { await p.evaluate(f); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${n}.png` }); }
  await p.evaluate(() => { G.S.settings.auto = 1; G.sideBattle(['zboub', 'popaul', 'kiki', 'lavazob'], G.gouffreFoes(4), { title: 'Gouffre', kind: 'combat' }); });
  await p.waitForTimeout(3500); await p.screenshot({ path: `${out}/combat.png` });
  await p.evaluate(() => { G.BATTLE.over = true; document.querySelectorAll('.modal-wrap').forEach(m => m.remove()); const it = G.S.inv.find(i => G.ITEMS[i.id].r === 'L') || G.S.inv[0]; G.itemInfo(it.iid); });
  await p.waitForTimeout(600); await p.screenshot({ path: `${out}/item.png` });
  await p.evaluate(() => { document.querySelectorAll('.modal-wrap').forEach(m => m.remove()); G.revealCreature('comete', { isNew: true, entry: { stage: 0 } }, 'Le sperme a donné...'); });
  await p.waitForTimeout(900); await p.screenshot({ path: `${out}/reveal.png` });
  console.log('erreurs :', errs.length ? errs.slice(0, 4) : 'aucune');
  await b.close();
})();
