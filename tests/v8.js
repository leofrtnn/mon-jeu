/* Tests V8 — navigation directe, kits de compétences, illustrations, économie, sauvegardes.
   Usage : node tests/v8.js   (serveur local :8765) · URL=... pour le site en ligne · SHOTS=dossier pour les captures */
const { chromium, devices } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/index.html';
const SHOTS = process.env.SHOTS || '';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], ignoreHTTPSErrors: true }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' | ' + ((e.stack || '').split('\n')[1] || '')));
  await p.goto(URL); await p.waitForSelector('.title-screen', { timeout: 30000 });
  const results = []; const ok = (n, c, info = '') => { results.push([n, !!c]); console.log(`${c ? 'OK  ' : 'ÉCHEC'} ${n}${info ? ' — ' + info : ''}`); };
  const shot = async (n) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${n}.png` }); };
  await p.evaluate(() => {
    G.dialog = async () => {}; G.S.tuto = Object.assign(G.S.tuto || {}, { battle: 1, ult: 1 });
    ['zboub', 'popaul', 'kiki', 'zizi', 'bigorneau', 'zigoto'].forEach(s => { if (!G.S.coll[s]) G.addCreature(s, { lvl: 18 }); });
    G.S.team = ['zboub', 'popaul', 'kiki', 'zizi']; G.S.gems = 5000; G.S.res.jus = 200000; G.dailyShownThisSession = true; G.save(true);
  });

  // 1. le bouton rouge ouvre directement l'équipe
  await p.evaluate(() => G.home()); await p.waitForTimeout(500); await shot('01-accueil');
  const lbl = await p.evaluate(() => document.getElementById('hBattle').innerText.replace(/\s+/g, ' '));
  await p.click('#hBattle'); await p.waitForTimeout(500); await shot('02-equipe');
  const scr = await p.evaluate(() => ({ team: !!document.querySelector('.team3'), gouffre: !!document.querySelector('.gouf3'), grid: document.querySelectorAll('.tmc').length, info: document.querySelectorAll('.tmc-info').length, floor: !!document.getElementById('tFloor') }));
  ok('Bouton rouge « COMBATTRE » → écran d\'équipe directement (pas d\'écran intermédiaire)', /COMBATTRE/.test(lbl) && scr.team && !scr.gouffre, lbl + ' ' + JSON.stringify(scr));
  ok('Équipe : tous les Zobs visibles avec un accès à leur fiche', scr.grid >= 6 && scr.info === scr.grid);
  // fiche depuis l'équipe, puis retour à l'équipe
  await p.click('.tmc-info'); await p.waitForTimeout(450); await shot('03-fiche-depuis-equipe');
  const fiche = await p.evaluate(() => ({ cre: !!document.querySelector('.cre3'), lvl: !!document.getElementById('cLvl'), evo: !!document.getElementById('cEvo'), asc: !!document.getElementById('cAsc'), gear: document.querySelectorAll('.c3-gear .gslot[data-slot]').length, stats: !!document.getElementById('cStats') }));
  ok('Fiche : niveau, évolution, ascension, 4 équipements, stats et compétences', fiche.cre && fiche.lvl && fiche.evo && fiche.asc && fiche.gear === 4 && fiche.stats, JSON.stringify(fiche));
  await p.click('.cre3 [data-close]'); await p.waitForTimeout(400);
  ok('Retour de la fiche vers l\'équipe', await p.evaluate(() => !!document.querySelector('.team3')));
  // emplacement de l'équipe : améliorer
  await p.click('.tms[data-i="0"]'); await p.waitForTimeout(300);
  const sm = await p.evaluate(() => ({ up: !!document.getElementById('smUp'), prof: !!document.getElementById('smProf') }));
  ok('Emplacement d\'équipe : « Fiche & améliorer » et « Stats & compétences »', sm.up && sm.prof);
  await p.click('#smUp'); await p.waitForTimeout(400);
  ok('« Fiche & améliorer » ouvre la fiche du Zob', await p.evaluate(() => !!document.querySelector('.cre3')));
  // infos d'étage depuis l'équipe
  await p.evaluate(() => G.gouffreFight(G.home)); await p.waitForTimeout(300);
  await p.click('#tFloor'); await p.waitForTimeout(400);
  ok('Infos d\'étage et paliers accessibles depuis l\'équipe', await p.evaluate(() => !!document.querySelector('.gouf3')));

  // 2. kits
  const kits = await p.evaluate(() => {
    const ids = Object.keys(G.KITS).filter(s => G.SPECIES[s]);
    const names = new Set(); let dup = 0, generic = 0;
    ids.forEach(s => G.SPECIES[s].sk.forEach(k => { const n = G.SKILLS[k].n; if (names.has(n + G.SKILLS[k].d)) dup++; names.add(n + G.SKILLS[k].d); if (['coupgland', 'claque', 'etincelle', 'pichenette', 'tapesoin', 'faussenote'].includes(k)) generic++; }));
    const players = Object.values(G.SPECIES).filter(s => !s.boss && s.sk);
    return { n: ids.length, all: players.every(s => G.KITS[s.id]), dup, generic, ref: ids.every(s => G.SPECIES[s].ref && G.SPECIES[s].refWhy), passives: ids.every(s => G.PASSIVES[G.SPECIES[s].ps] && G.PASSIVES[G.SPECIES[s].ps].d) };
  });
  ok('Chaque Zob a un kit unique (3 compétences + passif) inspiré d\'un Voidpet', kits.all && !kits.dup && !kits.generic && kits.ref && kits.passives, JSON.stringify(kits));
  // effets clés du moteur
  const eff = await p.evaluate(async () => {
    G.S.settings.auto = 1; G.speedMul = 60; G._testPace = 1;
    const mk = (sid, side) => { const u = G.makeEnemy(sid, 20, {}); u.side = side; return u; };
    const out = {};
    // Gravity Beam : x2 contre un boss
    const a = G.unitFromColl ? null : null; void a;
    out.vsBig = G.SKILLS[G.SPECIES.braquemart.sk[1]].vsBig === 2;
    out.dot = G.SKILLS[G.SPECIES.dardevil.sk[1]].dot[0] === 'saigne' && G.SKILLS[G.SPECIES.dardevil.sk[1]].dot[1] === 1;
    out.status = ['atkbas', 'antisoin', 'rapide', 'malaise', 'dime'].every(k => G.STATUS[k]);
    out.firstBlock = G.PASSIVES[G.SPECIES.zigoto.ps].f.firstBlock === 1;
    return out;
  });
  ok('Effets de référence présents (x2 sur boss/tank, saignement % des dégâts, statuts, blocage du 1er coup)', Object.values(eff).every(Boolean), JSON.stringify(eff));
  // combat réel avec Denial : la première attaque ennemie est bloquée
  const block = await p.evaluate(async () => {
    G.S.settings.auto = 1; G.speedMul = 60; G._testPace = 1; let blocked = 0;
    const jr = G.jr; G.jr = function (h) { if (/Non Merci/.test(h)) blocked++; return jr.apply(this, arguments); };
    await G.sideBattle(['zigoto', 'zboub', 'kiki', 'popaul'], G.gouffreFoes(5), { title: 'T' });
    G.jr = jr; document.querySelectorAll('.modal-wrap').forEach(m => m.remove()); return blocked;
  });
  ok('En combat : « Non Merci » bloque la première attaque ennemie', block >= 1, block + ' blocage(s)');

  // 3. illustrations et récompenses
  await p.evaluate(() => { void G.rewardsPopup({ jus: 5000, ore: 800, cristal: 2, eclat: 1, gems: 50 }, [Object.keys(G.ITEMS).find(k => G.ITEMS[k].r === 'L')]); }); await p.waitForTimeout(900); await shot('04-recompenses');
  const rw = await p.evaluate(() => ({ tiles: document.querySelectorAll('.rw8 .t').length, art: document.querySelectorAll('.rw8 .t svg').length, rays: document.querySelectorAll('.rw8 .rays').length, rar: [...document.querySelectorAll('.rw8 .t')].map(t => t.className.match(/r-(\w)/)[1]).join('') }));
  ok('Récompenses : tuiles illustrées, rareté visible, rayons pour légendaire', rw.tiles === 5 && rw.art >= 5 && rw.rays >= 1 /* V9 : les Bulbiz n'apparaissent que dans les coffres */, JSON.stringify(rw));
  await p.evaluate(() => document.querySelectorAll('.modal-wrap').forEach(m => m.remove()));
  await p.evaluate(() => G.bagGrid()); await p.waitForTimeout(400); await shot('05-sac');
  const bag = await p.evaluate(() => { const n = [...document.querySelectorAll('.bag-res .br small')].map(s => s.textContent); return { names: n, dup: n.length !== new Set(n).size, sets: !!document.getElementById('bSets'), dust: n.some(x => /Poussi/.test(x)), art: document.querySelectorAll('.br.art8 svg').length }; });
  ok('Sac : ressources utiles seulement, illustrées, sans doublon ni bouton « Sets »', !bag.dup && !bag.sets && !bag.dust && bag.art >= 6, JSON.stringify(bag));

  // 4. économie
  const eco = await p.evaluate(() => ({ key40: G.ECO.xpTrain(40), need40: G.xpNeed(40), key70: G.ECO.xpTrain(70), need70: G.xpNeed(70), rec: G.recycleValue({ id: 'casque', lv: 0 }), boss: G.ECO.bossDung(40) }));
  ok('XP Train : une clé ≈ un niveau du niveau moyen de l\'équipe', eco.key40 >= eco.need40 * 0.85 && eco.key70 >= eco.need70 * 0.85 && eco.key70 < eco.need70 * 1.3, JSON.stringify(eco));
  ok('Recyclage : rend du Minerai seulement (plus de monnaies inutiles)', Object.keys(eco.rec).join() === 'ore');
  const mig = await p.evaluate(() => { const S = JSON.parse(localStorage.getItem('chibrequest_save_v1')); S.res.dust = 40; delete S.v8; localStorage.setItem('chibrequest_save_v1', JSON.stringify(S)); const ore0 = S.res.ore; G.load(); return { dust: G.res('dust'), ore: G.res('ore') - ore0, v8: G.S.v8 }; });
  ok('Sauvegarde : la poussière devient du Minerai', mig.dust === 0 && mig.ore >= 200 && mig.v8 === 1, JSON.stringify(mig));

  // 5. combat lisible et beau
  await p.evaluate(() => { G.S.settings.auto = 1; G.speedMul = 1; G._testPace = 0; window.__bt = G.sideBattle(['zboub', 'popaul', 'kiki', 'zizi'], G.gouffreFoes(4), { title: 'Gouffre' }); });
  await p.waitForFunction(() => G.BATTLE && G.BATTLE.journal && G.BATTLE.journal.length >= 5, null, { timeout: 30000 }); await shot('06-combat');
  const bt = await p.evaluate(() => ({ panel: !!document.querySelector('#bskills .b-skn'), gbar: document.querySelectorAll('.gbar').length, next: !!document.querySelector('.tl-item.next em') }));
  ok('Combat : panneau de compétence, barres de tour, prochain acteur affiché', bt.panel && bt.gbar >= 5 && bt.next, JSON.stringify(bt));
  await p.evaluate(() => { G.speedMul = 30; });
  await p.evaluate(async () => { await window.__bt; });

  ok('Aucune erreur JavaScript', !errs.length, errs.slice(0, 4).join(' || '));
  const fail = results.filter(r => !r[1]).length;
  console.log(`\n${results.length - fail}/${results.length} réussis`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
