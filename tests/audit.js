/* Audit automatique des systèmes de Slipland — exécuté dans le navigateur (Playwright).
   Usage : node tests/audit.js  (serveur local sur :8765) */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 }); await p.waitForTimeout(300);
  const report = await p.evaluate(() => {
    const fails = [], ok = [];
    const check = (name, cond, info = '') => (cond ? ok : fails).push(name + (cond ? '' : ' — ' + info));
    G.save = () => {}; G.toast = () => {};
    // 1. rendu de toutes les formes
    let renderErr = 0;
    G.SPECIES_LIST.forEach(s => { for (let st = 0; st <= G.maxStage(s.id); st++) { try { G.speciesSVG(s.id, st); G.speciesSVG(s.id, st, { silhouette: true }); G.speciesSVG(s.id, st, { shiny: true }); } catch (e) { renderErr++; } } });
    Object.keys(G.BOSSES).forEach(k => { try { G.speciesSVG(k, 0, { boss: true }); } catch (e) { renderErr++; } });
    check('Rendu de toutes les formes et boss', renderErr === 0, renderErr + ' erreurs');
    // 2. stats finies pour toutes combinaisons
    let bad = 0;
    G.SPECIES_LIST.forEach(s => { [1, 4, 8].forEach(evo => [0, 3, 5].forEach(asc => { const e = { lvl: 30 + 10 * asc, xp: 0, stage: G.stageFromEvo(s.id, evo), evo, asc, stars: 3, nature: 2, perks: [], train: { atk: 10, hp: 5 }, items: {} }; const st = G.calcStats(s.id, e, {}); if (![st.hp, st.atk, st.def, st.spd, st.crit].every(Number.isFinite) || st.hp <= 0) bad++; })); });
    check('Stats finies (évo × ascension × entraînement)', bad === 0, bad + ' cas');
    // 3. cohérence stade/forme
    let incons = 0; G.SPECIES_LIST.forEach(s => { for (let ev = 1; ev <= 5; ev++) { const st = G.stageFromEvo(s.id, ev); if (st > G.maxStage(s.id)) incons++; } });
    check('Stade → forme toujours valide', incons === 0, incons + ' cas');
    // 4. compétences des ennemis indépendantes de la collection du joueur
    G.S.coll = {}; G.addCreature('popaul', { lvl: 50 }); G.S.coll.popaul.evo = 5;
    const en = G.makeEnemy('popaul', 5);
    check('Ennemis non boostés par l\'évolution du joueur', en.skills.every(s => s.pw <= 1.01), 'pw ennemi = ' + en.skills[0].pw);
    const al = G.unitFromColl('popaul', null, []);
    check('Créature du joueur : bonus d\'évolution appliqué', al.skills[0].pw > 1.2, 'pw = ' + al.skills[0].pw);
    check('Créature du joueur : ultime présent', al.skills.some(s => s.ult), '');
    // 5. rendu des ennemis sans les cosmétiques/évo du joueur
    G.S.coll.popaul.cos = { hat: 'pirate' };
    const svgEnemy = G.speciesSVG('popaul', G.S.coll.popaul.stage, { plain: true, cos: false });
    check('Visuel ennemi sans chapeau du joueur', !svgEnemy.includes('#1b1424" stroke'), '');
    // 6. probabilités
    for (const k in G.EGGS) { const sum = Object.values(G.EGGS[k].rates).reduce((a, b) => a + b, 0); check('Taux œuf ' + k + ' = 100%', Math.abs(sum - 100) < 1e-9, sum); }
    let invalid = 0; [0, 1, 2.6, 5, 50].forEach(bn => { const c2 = {}; for (let i = 0; i < 2000; i++) { const id = G.rollItem(bn); if (!G.ITEMS[id]) invalid++; c2[G.ITEMS[id].r] = 1; } if (!c2.C) invalid++; });
    check('rollItem : distribution valide même avec un bonus énorme (communs toujours possibles)', invalid === 0, invalid + ' anomalies');
    const cnt = {}; for (let i = 0; i < 4000; i++) { const id = G.rollItem(0); cnt[G.ITEMS[id].r] = (cnt[G.ITEMS[id].r] || 0) + 1; }
    check('rollItem(0) : majorité de communs', (cnt.C || 0) > 1500, JSON.stringify(cnt));
    check('rollItem : aucun objet exclusif tiré au hasard', !Array.from({ length: 2000 }, () => G.rollItem(1)).some(id => G.ITEMS[id].ex), '');
    // 7. coffre hors-ligne
    G.S.chest = { start: Date.now() - 3 * 86400000, carry: {} };
    check('Coffre plafonné à 24 h hors ligne', G.chestElapsed() === G.CHEST_MAX, G.chestElapsed());
    G.S.chest = { start: Date.now() - 10 * 60000, carry: {} };
    check('Coffre fermé avant 30 min', G.claimChest(false) === null, '');
    G.S.chest = { start: Date.now() + 3600000, carry: {} };
    check('Coffre : horloge reculée → 0 (pas de négatif)', G.chestElapsed() === 0, G.chestElapsed());
    G.S.chest = { start: Date.now() - 86400000, carry: {} }; G.S.res.ore = 0;
    const r = G.chestRates(); const cl = G.claimChest(false);
    check('Coffre 24 h = production journalière', Math.abs(cl.res.ore - Math.floor(r.ore)) <= 1, cl.res.ore + ' vs ' + r.ore);
    check('Coffre 24 h = 4 objets', cl.items.length === 4, cl.items.length);
    // 8. battle pass & calendrier
    let bpBad = 0; for (let l = 1; l <= G.BP_LEVELS; l++) [false, true].forEach(el => { const rw = G.bpReward(l, el); if (!Object.values(rw).every(v => v > 0)) bpBad++; });
    check('Battle pass : 100 récompenses valides', bpBad === 0, bpBad);
    check('Calendrier 30 jours valide', G.DAILY30.length === 30 && G.DAILY30.every(r => Object.values(r).every(v => v > 0)), '');
    // 9. migration
    const v2 = { v: 1, created: 1, gems: 10, poils: 0, coll: { zboub: { lvl: 22, xp: 0, stage: 2, stars: 1, nature: 0, item: 5, perks: [] }, teub: { lvl: 12, xp: 0, stage: 1, stars: 1, nature: 0, item: null, perks: [] } }, inv: [{ iid: 5, id: 'couronne', lv: 2 }], dex: { seen: {}, caught: {}, shiny: {} }, stats: {}, ach: {}, daily: { last: '', streak: 0 }, quests: { date: '', list: [] }, settings: { sound: 1 }, team: ['zboub'], upg: {}, scores: [], codes: {} };
    G.S = JSON.parse(JSON.stringify(v2)); ['cosOwned', 'dexClaimed', 'tuto'].forEach(k => G.S[k] = {}); G.migrate();
    check('Migration v2 → v5 : forme 2 → stade V', G.S.coll.zboub.evo === 5 && G.S.coll.zboub.stage === 2, JSON.stringify(G.S.coll.zboub));
    check('Migration v2 → v5 : forme 1 → stade III (Teub)', G.S.coll.teub.evo === 3 && G.S.coll.teub.stage === 1, JSON.stringify(G.S.coll.teub));
    check('Migration v2 : objet porté → emplacement', G.S.coll.zboub.items.tete === 5, JSON.stringify(G.S.coll.zboub.items));
    const snap = JSON.stringify(G.S.coll); G.migrate();
    check('Migration idempotente', snap === JSON.stringify(G.S.coll), '');
    check('Migration : maxEvo synchronisé', (G.S.stats.maxEvo || 0) >= 5, 'maxEvo=' + G.S.stats.maxEvo);
    // 10. évolution / ascension / entraînement / équipement
    G.S.coll = {}; G.addCreature('kiki', { lvl: 30 }); const k = G.S.coll.kiki; Object.assign(G.S.res, { cristal: 999, jus: 9e6, eclat: 999, ore: 9e6, gland: 9 }); k.bat = 200;
    let guard = 0; const evoAll = () => { let g2 = 0; while (g2++ < 10) { k.lvl = Math.max(k.lvl, G.lvlCap(k)); if (!G.canEvolve('kiki')) break; G.doEvolve('kiki'); } }; evoAll();
    check('Évolution bloquée par l\'ascension au stade IV', k.evo === 4, 'evo=' + k.evo);
    while (k.asc < 5 && guard++ < 50) { k.lvl = G.lvlCap(k); k.dbk = 1; if (!G.doAscend('kiki')) { evoAll(); if (!G.doAscend('kiki')) break; } }
    check('Ascension ★5 atteignable', k.asc === 5, 'asc=' + k.asc + ' evo=' + k.evo + ' aff=' + G.affinity(k));
    evoAll();
    check('Stade V atteint après ascension', k.evo === 5, k.evo);
    check('Niveau max 80 au stade V', G.lvlCap(k) === 80, G.lvlCap(k));
    let t = 0; while (G.doTrain('kiki', 'hp') && t < 99) t++;
    check('Entraînement plafonné à 25 par stat', k.train.hp === 25, k.train.hp);
    check('Points d\'entraînement ≤ limite', G.trainUsed(k) <= G.trainCap(k), G.trainUsed(k) + '/' + G.trainCap(k));
    const iid = G.giveItem('couronne'); G.equip('kiki', iid); const iid2 = G.giveItem('bonnet'); G.equip('kiki', iid2);
    check('Équipement : un seul objet par emplacement', Object.values(k.items).length === 1 && k.items.tete === iid2, JSON.stringify(k.items));
    G.addCreature('zboub'); G.equip('zboub', iid2);
    check('Équipement : objet retiré de l\'ancien porteur', !k.items.tete && G.S.coll.zboub.items.tete === iid2, '');
    // 11. vieux écran de détail : évolution cohérente avec le nouveau système
    check('Ancien détail n\'utilise plus EVO_LEVELS', !/EVO_LEVELS\[e\.stage\]/.test(G.creatureDetail.toString()), '');
    // 12. gacha et œufs : pas de secret tirable
    let sec = 0; G.S.gems = 1e7; for (let i = 0; i < 300; i++) { const h = G.hatch('cosmique', false); if (G.SPECIES[h.sid].secret) sec++; }
    check('Œufs : aucune créature secrète', sec === 0, sec);
    // 13. quêtes : 6 quêtes uniques
    G.S.quests = { date: '', list: [] }; G.refreshQuests();
    check('6 quêtes du jour distinctes', G.S.quests.list.length === 6 && new Set(G.S.quests.list.map(q => q.st)).size === 6, G.S.quests.list.length);
    return { fails, ok: ok.length };
  });
  console.log(`✅ ${report.ok} vérifications réussies`);
  report.fails.forEach(f => console.log('❌ ' + f));
  if (errs.length) console.log('Erreurs JS :', errs);
  await b.close();
  process.exit(report.fails.length ? 1 : 0);
})();
