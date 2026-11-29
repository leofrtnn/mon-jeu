/* Tests V7 — fidélité au jeu de référence.
   Usage : node tests/v7.js   (serveur local sur :8765)  ·  SHOTS=dossier pour les captures */
const { chromium, devices } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/index.html';
const SHOTS = process.env.SHOTS || '';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], ignoreHTTPSErrors: true }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' | ' + ((e.stack || '').split('\n')[1] || '')));
  await p.goto(URL); await p.waitForSelector('.title-screen', { timeout: 20000 });
  const results = []; const ok = (n, c, info = '') => { results.push([n, !!c, info]); console.log(`${c ? 'OK  ' : 'ÉCHEC'} ${n}${info ? ' — ' + info : ''}`); };
  const shot = async (name) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}.png` }); };
  await p.evaluate(() => {
    G.dialog = async () => {}; G.S.tuto = Object.assign(G.S.tuto || {}, { battle: 1, ult: 1 });
    ['zboub', 'popaul', 'kiki', 'zizi'].forEach(s => { if (!G.S.coll[s]) G.addCreature(s, { lvl: 20 }); });
    G.S.team = ['zboub', 'popaul', 'kiki', 'zizi']; G.S.gems = 20000; G.dailyShownThisSession = true; G.save(true);
  });

  // 1. mécaniques inventées retirées
  const inv = await p.evaluate(() => ({ ult: Object.keys(G.ULTS).length, combos: G.skillCombo && G.skillCombo('a', { id: 'b', p: 1 }, {}), syn: G.synergies(['zboub', 'popaul']).length, sf: Object.keys(G.SECRET_FORMS).length, run: !!G.RUN, weather: /WEATHER|weather/.test(G.startBattle.toString()) }));
  ok('Ultimes, combos, synergies, formes secrètes, expéditions retirés', !inv.ult && !inv.combos && !inv.syn && !inv.sf && !inv.run, JSON.stringify(inv));
  await p.evaluate(() => G.home()); await p.waitForTimeout(400); await shot('01-accueil');
  const home = await p.evaluate(() => ({ gone: ['hFloors', 'hTree', 'hAch', 'hRun'].filter(id => document.getElementById(id)), kept: ['hDaily', 'hBP', 'hRank', 'hQuests', 'hTracks', 'btnMis', 'hTrain', 'hBattle', 'hEv', 'hDB', 'hChest'].filter(id => !document.getElementById(id)) }));
  ok('Accueil : systèmes retirés absents, systèmes de la référence présents', !home.gone.length && !home.kept.length, JSON.stringify(home));

  // 2. XP : aucun gain en combat, étages normaux sans butin
  const xp = await p.evaluate(() => {
    const before = Object.fromEntries(G.S.team.map(s => [s, [G.S.coll[s].lvl, G.S.coll[s].xp]]));
    const inv0 = G.S.inv.length, jus0 = G.res('jus');
    const g = G.gouffreState(); g.lvl = 3; const out = G.gouffreWin(3, G.S.team);
    const after = Object.fromEntries(G.S.team.map(s => [s, [G.S.coll[s].lvl, G.S.coll[s].xp]]));
    const g10 = G.gouffreRewards(10);
    return { same: JSON.stringify(before) === JSON.stringify(after), inv: G.S.inv.length - inv0, jus: G.res('jus') - jus0, rw: out.rw, xp: out.xp, boss10: g10 };
  });
  ok('Étage normal : 0 XP, aucun objet, aucune ressource', xp.same && xp.inv === 0 && xp.jus === 0 && !Object.keys(xp.rw).length && xp.xp === 0, JSON.stringify(xp));
  ok('Étage de boss : récompenses de progression (XP en objet, minerai ; V9 : Bulbiz seulement en coffre)', xp.boss10.jus > 0 && !xp.boss10.cristal && xp.boss10.ore > 0);
  const manual = await p.evaluate(() => { G.S.res.jus = 1e6; G.S.coll.zboub.lvl = 10; G.S.coll.zboub.xp = 0; const l0 = G.S.coll.zboub.lvl; const n = G.levelWithJus('zboub', 1); return { l0, l1: G.S.coll.zboub.lvl, n }; });
  ok('Le joueur donne l\'XP à la main depuis la fiche', manual.l1 === manual.l0 + 1, JSON.stringify(manual));

  // 3. équipement : 4 emplacements visibles
  const gear = await p.evaluate(() => {
    const ids = ['casque', 'cravate', 'hache', 'bottes']; const e = G.S.coll.popaul; e.items = {};
    ids.forEach(id => G.equip('popaul', G.giveItem(id)));
    const svg = G.speciesSVG('popaul', e.stage);
    return { order: G.SLOT_ORDER, items: Object.keys(e.items), look: Object.keys(G.gearLook(e)), names: G.SLOT_ORDER.map(k => G.SLOTS[k].n) };
  });
  ok('4 emplacements : Tête, Cou, Mains, Pieds', JSON.stringify(gear.order) === '["tete","cou","mains","pieds"]' && gear.items.length === 4, JSON.stringify(gear));
  ok('Équipement visible (mains tenues, chaussures sur les deux pieds)', ['tete', 'cou', 'md', 'pg', 'pd'].every(k => gear.look.includes(k)));
  await p.evaluate(() => G.gearScreen('popaul')); await p.waitForTimeout(400); await shot('02-equipement');
  const gs = await p.evaluate(() => document.querySelectorAll('.gd-slot').length);
  ok('Écran d\'équipement : 4 cases', gs === 4, String(gs));

  // 4. invocation Bite à branler
  await p.evaluate(() => G.hatchScreen()); await p.waitForTimeout(400); await shot('03-bite');
  const h = await p.evaluate(() => ({ title: document.querySelector('.ht-title h1').textContent, svg: !!document.querySelector('#hEgg svg'), names: Object.values(G.EGGS).map(e => e.n), egg: /œuf|Œuf/i.test(document.querySelector('.hatch3').innerText) }));
  ok('Écran « Bite à branler » sans œufs', h.title === 'BITE À BRANLER' && h.svg && !h.egg, JSON.stringify(h));
  const n0 = await p.evaluate(() => Object.keys(G.S.coll).length);
  await p.click('#h1'); await p.waitForTimeout(1000); await shot('04-branle');
  await p.waitForSelector('.reveal, .rv10', { timeout: 8000 }); await shot('05-revelation');
  const rv = await p.evaluate(() => ({ t: document.querySelector('.rv-title').textContent, n: Object.keys(G.S.coll).length }));
  ok('Le sperme révèle le Zob, ajouté à la collection', /sperme/.test(rv.t) && rv.n >= n0, JSON.stringify(rv));
  await p.evaluate(() => document.querySelectorAll('.modal-wrap').forEach(m => m.remove()));
  const dup = await p.evaluate(() => { const w0 = G.res('eclat'); const r = G.addCreature('zboub'); return { wish: r.wish, d: G.res('eclat') - w0, stars: G.S.coll.zboub.stars }; });
  ok('Doublon : +1 Vœu', dup.wish && dup.d === 1 && dup.stars === 1, JSON.stringify(dup));

  // 5. ascension par vœux
  const asc = await p.evaluate(() => { const e = G.S.coll.kiki; e.asc = 0; G.S.res.eclat = 3; const c = G.ascCheck('kiki'); const okk = G.doAscend('kiki'); return { need: c.need, okk, asc: e.asc, left: G.res('eclat'), need2: G.ascCheck('kiki').need }; });
  ok('Ascension : 1 vœu puis 2 vœux...', asc.need === 1 && asc.okk && asc.asc === 1 && asc.left === 2 && asc.need2 === 2, JSON.stringify(asc));
  await p.evaluate(() => G.creatureScreen('kiki')); await p.waitForTimeout(400); await shot('06-fiche');
  const cf = await p.evaluate(() => ({ train: !!document.querySelector('.trs-btn, .tr-stats'), asc: document.getElementById('cAsc').textContent }));
  ok('Fiche : pas d\'entraînement de stats, ascension en vœux', !cf.train && /ASCENSION/.test(cf.asc), JSON.stringify(cf));

  // 6. entraînement façon référence
  await p.evaluate(() => G.trainingScreen('xp')); await p.waitForTimeout(400); await shot('07-xptrain');
  const tr = await p.evaluate(() => ({ tabs: [...document.querySelectorAll('.t7-tabs button')].map(b => b.textContent), keys: document.querySelector('.t7-keys').innerText }));
  ok('Entraînement : onglets XP TRAIN et BOSS, 10 clés', tr.tabs.join('|') === 'XP TRAIN|BOSS' && /\/10/.test(tr.keys), JSON.stringify(tr));
  await p.evaluate(() => G.trainingScreen('boss')); await p.waitForTimeout(300); await shot('08-boss');

  // 7. combat lisible : journal, vitesses nommées, cible, jauge de tour
  await p.evaluate(() => { G.S.settings.auto = 1; G.speedMul = 1; G.S.settings.speed = 1; const foes = G.gouffreFoes(2); window.__bt = G.sideBattle(['zboub', 'popaul', 'kiki', 'zizi'], foes, { title: 'Test' }); });
  await p.waitForSelector('.battle-screen', { timeout: 5000 });
  const t0 = Date.now();
  await p.waitForFunction(() => G.BATTLE && G.BATTLE.journal && G.BATTLE.journal.length >= 6, null, { timeout: 30000 });
  await p.waitForTimeout(300); await shot('09-combat');
  const bt = await p.evaluate(() => ({ speed: document.getElementById('bSpeed').textContent, j: G.BATTLE.journal.map(x => x.html.replace(/<[^>]+>/g, '')).slice(0, 8), gbar: document.querySelectorAll('.gbar').length, weather: !!document.querySelector('.b-weather') }));
  ok('Combat : vitesse « Normale », journal détaillé, jauge de tour, pas de météo', bt.speed === 'Normale' && bt.j.length >= 6 && bt.gbar >= 5 && !bt.weather, JSON.stringify(bt));
  const perAction = (Date.now() - t0) / Math.max(1, (await p.evaluate(() => G.BATTLE.journal.filter(x => x.cls === 'act').length)));
  ok('Rythme normal : au moins 1,2 s par action', perAction >= 1200, Math.round(perAction) + ' ms par action');
  await p.click('#bJour'); await p.waitForTimeout(400); await shot('10-journal');
  const jo = await p.evaluate(() => document.getElementById('bjwrap').classList.contains('open') && document.querySelectorAll('#bjournal p').length);
  ok('Le journal s\'ouvre et garde les actions', jo >= 6, String(jo));
  await p.click('#bjClose');
  await p.click('#bSpeed'); const sp2 = await p.evaluate(() => document.getElementById('bSpeed').textContent);
  await p.click('#bSpeed'); const sp3 = await p.evaluate(() => document.getElementById('bSpeed').textContent);
  ok('Vitesses : Normale → Accélérée → Rapide', sp2 === 'Accélérée' && sp3 === 'Rapide', sp2 + ' / ' + sp3);
  const res = await p.evaluate(async () => await window.__bt);
  ok('Le combat automatique va jusqu\'au bout', res && typeof res.win === 'boolean');
  const lvl = await p.evaluate(() => G.S.coll.zizi.lvl);
  ok('Aucune XP gagnée en combat', lvl === 20, 'zizi niveau ' + lvl);

  // 8. migration d'une sauvegarde V6
  const mig = await p.evaluate(() => {
    const S = JSON.parse(localStorage.getItem('chibrequest_save_v1'));
    delete S.v7; const e = S.coll.popaul; const it = e.items; e.items = { tete: it.tete, mg: it.mains, pd: it.pieds }; e.stars = 3; S.res.eclat = 40; S.res.gland = 2;
    localStorage.setItem('chibrequest_save_v1', JSON.stringify(S)); G.load();
    const e2 = G.S.coll.popaul; return { items: Object.keys(e2.items).sort(), stars: e2.stars, eclat: G.res('eclat'), v7: G.S.v7 };
  });
  ok('Migration V6 → V7 (6 cases → 4, étoiles et éclats → vœux)', mig.items.join() === 'mains,pieds,tete' && mig.stars === 1 && mig.v7 === 1 && mig.eclat >= 9, JSON.stringify(mig));

  ok('Aucune erreur JavaScript', !errs.length, errs.slice(0, 5).join(' || '));
  const fail = results.filter(r => !r[1]).length;
  console.log(`\n${results.length - fail}/${results.length} réussis`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
