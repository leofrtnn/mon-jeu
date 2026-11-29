/* Planche de captures des écrans principaux (contrôle visuel sur téléphone).
   Usage : node tests/gallery.js <dossier>   (serveur local sur :8765) */
const { chromium, devices } = require('playwright');
const out = process.argv[2] || '.';
const SCREENS = ['home', 'gouffreScreen', 'dailyBossScreen', 'petsScreen', ['creatureScreen', 'popaul'], ['gearScreen', 'popaul'], 'hatchScreen', 'bagGrid', 'shopScreen', 'trainingScreen', 'dailyQuests3', 'gouffreFight', ['profile3', 'popaul'], 'tracksScreen', 'eventScreen', 'settings3', 'settingsScreen'];
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }); const p = await ctx.newPage();
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 });
  await p.screenshot({ path: `${out}/g00-title.png` });
  await p.evaluate(() => { G.dialog = async () => {}; ['zboub', 'popaul', 'kiki', 'zizi', 'lavazob'].forEach(s => { if (!G.S.coll[s]) G.addCreature(s, { lvl: 14 }); }); G.S.team = ['zboub', 'popaul', 'kiki', 'zizi']; ['casque', 'hache', 'bottes', 'cravate'].forEach((id, i) => G.equip('popaul', G.giveItem(id))); G.dailyShownThisSession = true; });
  let i = 1;
  for (const s of SCREENS) {
    await p.evaluate(async (s) => { const [f, a] = Array.isArray(s) ? s : [s]; G[f](a); await G.sleep(600); document.querySelectorAll('.modal-wrap').forEach(m => m.remove()); }, s);
    await p.screenshot({ path: `${out}/g${String(i++).padStart(2, '0')}-${Array.isArray(s) ? s[0] : s}.png` });
  }
  await p.evaluate(async () => { G.alert('Exemple de fenêtre', '<p class="center">Une fenêtre du jeu avec ses boutons.</p>'); await G.sleep(500); });
  await p.screenshot({ path: `${out}/g${String(i++).padStart(2, '0')}-modal.png` });
  await b.close();
})();
