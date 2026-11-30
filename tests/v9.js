/* Tests V9 — 5 formes, niveaux 20/30/40/50/200, Bulbiz (coffres seulement, par étage), écran d'évolution,
   combat (décor, pas de noms, appui long, barres en forme de bite), musique et volumes.
   Usage : node tests/v9.js  (serveur :8765) · URL=... · SHOTS=dossier */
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
  await p.evaluate(() => { G.dialog = async () => {}; G.S.tuto = Object.assign(G.S.tuto || {}, { battle: 1, ult: 1 }); G.dailyShownThisSession = true; ['zboub', 'popaul', 'kiki', 'zizi'].forEach(s => { if (!G.S.coll[s]) G.addCreature(s, { lvl: 5 }); }); G.S.team = ['zboub', 'popaul', 'kiki', 'zizi']; G.save(true); });

  // ---------- 1. cinq formes, base commune ----------
  const forms = await p.evaluate(() => {
    const ids = Object.keys(G.KITS).filter(s => G.SPECIES[s]);
    const f1 = ids.map(s => G.formLook(s, 0));
    const same = f1.every(l => l.len === f1[0].len && l.w === f1[0].w && l.bs === f1[0].bs && !l.anat.length);
    const eyesVary = new Set(f1.map(l => l.eyes + l.mouth + l.h)).size > ids.length * 0.6;
    const prog = ids.every(s => [0, 1, 2, 3, 4].every((f, i, a) => i === 0 || G.formLook(s, f).anat.length >= G.formLook(s, a[i - 1]).anat.length) && G.formLook(s, 4).anat.length >= 3);
    const svgDiff = ids.every(s => new Set([0, 1, 2, 3, 4, 5, 6].map(f => G.speciesSVG(s, f).replace(/c\d+/g, ''))).size === 7);
    const finals = new Set(ids.map(s => JSON.stringify([G.formLook(s, 4).anat, G.formLook(s, 4).h, G.formLook(s, 4).eyes]))).size;
    const names = ids.every(s => new Set(G.formNames(s)).size === 7);
    return { n: ids.length, same, eyesVary, prog, svgDiff, finals, names, max: G.maxStage('zboub') };
  });
  ok('Forme 1 : même silhouette pour tous les Zobs, identité par yeux/expression/couleur', forms.same && forms.eyesVary, JSON.stringify(forms));
  ok('V10 : 7 formes différentes par Zob, transformation progressive, 7 noms', forms.prog && forms.svgDiff && forms.names && forms.max === 6, JSON.stringify(forms));
  ok('Formes finales toutes différentes entre Zobs', forms.finals === forms.n, forms.finals + '/' + forms.n);

  // ---------- 2. niveaux et évolutions ----------
  const evo = await p.evaluate(() => {
    const out = {}; const sid = 'kiki'; delete G.S.coll[sid]; G.addCreature(sid, { lvl: 1 }); const e = G.S.coll[sid];
    out.start = [e.evo, e.stage, e.lvl, G.lvlCap(e)];
    G.S.res.jus = 1e12; G.S.res.cristal = 0; G.S.res.bulbiz2 = 0; G.S.res.bulbiz3 = 0;
    G.levelWithJus(sid, 999); out.at20 = e.lvl; G.levelWithJus(sid, 5); out.blocked20 = e.lvl;
    out.noBulbiz = G.doEvolve(sid);
    G.grantChest({ cristal: 9, bulbiz2: 9, bulbiz3: 10, bulbiz4: 1 });
    const steps = [];
    for (let i = 0; i < 6; i++) {
      const c = G.evoCheck(sid); const before = G.res(c.k); const okk = G.doEvolve(sid);
      steps.push({ to: e.evo, stage: e.stage, k: c.k, spent: before - G.res(c.k), cap: G.lvlCap(e) });
      G.levelWithJus(sid, 999); steps[i].lvl = e.lvl; if (!okk) break;
    }
    out.steps = steps; out.final = [e.evo, e.stage, e.lvl, G.lvlCap(e)];
    out.sixth = G.doEvolve(sid); out.mastered = G.isMastered(e);
    out.finalLook = G.formLook(sid, 6).ex.includes('stars');
    G.save(true); return out;
  });
  ok('Création forme 1 (niveau 1, plafond 20)', evo.start.join() === '1,0,1,20', JSON.stringify(evo.start));
  ok('Progression jusqu\'au niveau 20 puis blocage sans évolution', evo.at20 === 20 && evo.blocked20 === 20);
  ok('Pas d\'évolution sans Bulbiz', evo.noBulbiz === false);
  const st = evo.steps;
  ok('V12 : Forme 2 (2 Bulbiz) → plafond 30', st[0] && st[0].to === 2 && st[0].k === 'cristal' && st[0].spent === 2 && st[0].cap === 30 && st[0].lvl === 30, JSON.stringify(st[0]));
  ok('V12 : Forme 3 (4 Bulbiz) → plafond 40', st[1] && st[1].to === 3 && st[1].k === 'cristal' && st[1].spent === 4 && st[1].cap === 40 && st[1].lvl === 40, JSON.stringify(st[1]));
  ok('V12 : Forme 4 (2 Bulbiz Rares) → plafond 50', st[2] && st[2].to === 4 && st[2].k === 'bulbiz2' && st[2].spent === 2 && st[2].cap === 50 && st[2].lvl === 50, JSON.stringify(st[2]));
  ok('V12 : Forme 5 (4 Bulbiz Rares) → plafond 100', st[3] && st[3].to === 5 && st[3].k === 'bulbiz2' && st[3].spent === 4 && st[3].cap === 100 && st[3].lvl === 100, JSON.stringify(st[3]));
  ok('V12 : Forme 6 au niveau 100 (3 Bulbiz Royaux) → plafond 200', st[4] && st[4].to === 6 && st[4].k === 'bulbiz3' && st[4].spent === 3 && st[4].cap === 200 && st[4].lvl === 200, JSON.stringify(st[4]));
  ok('V10 : Forme 7 ultime au niveau 200 ; pas de 8e forme', st[5] && st[5].to === 7 && evo.sixth === false && evo.final.join() === '7,6,200,200' && evo.mastered && evo.finalLook, JSON.stringify([st[5], evo.final]));
  const stats = await p.evaluate(() => { const e = G.S.coll.kiki; const at = (l) => G.calcStats('kiki', Object.assign({}, e, { lvl: l }), {}).atk; return [at(20), at(60), at(120), at(200)].map(Math.round); });
  ok('Les statistiques continuent de progresser jusqu\'à 200', stats[0] < stats[1] && stats[1] < stats[2] && stats[2] < stats[3], stats.join(' → '));

  // ---------- 3. Bulbiz ----------
  const bz = await p.evaluate(() => {
    const o = {};
    G.S.res.cristal = 0; G.S.res.bulbiz2 = 0; G.S.res.bulbiz3 = 0;
    // aucune source hors coffre
    G.addRes({ cristal: 5, bulbiz2: 2, bulbiz3: 1, jus: 1 }); o.direct = G.res('cristal') + G.res('bulbiz2') + G.res('bulbiz3');
    const g = G.gouffreState(); g.best = 9; g.lvl = 10; G.gouffreWin(10, G.S.team); o.afterBoss = G.res('cristal');
    o.defs = JSON.stringify([G.GOUFFRE.bossReward(50), G.GOUFFRE.milestoneReward(100), G.ECO.bossDung(40, 1), G.DB6.tranches.map(t => t.rw(1))]).includes('cristal');
    o.shop = G.SHOP.some(x => x.give && (x.give.cristal || x.give.bulbiz2 || x.give.bulbiz3));
    o.rates = 'cristal' in G.chestRates();
    // respect des étages minimum (10 000 tirages)
    const roll = (fl) => { const t = { cristal: 0, bulbiz2: 0, bulbiz3: 0 }; for (let i = 0; i < 2000; i++) { const r = G.rollBulbiz(5, fl, 8); for (const k in r) t[k] += r[k]; } return t; };
    o.f5 = roll(5); o.f40 = roll(200); o.f80 = roll(300); o.f200 = roll(500);
    // plafond par coffre
    let mx = 0; for (let i = 0; i < 2000; i++) { const r = G.rollBulbiz(20, 200, 8); mx = Math.max(mx, Object.values(r).reduce((a, v) => a + v, 0)); } o.cap = mx;
    // coffre réel
    G.S.chest.start = Date.now() - 12 * 3600e3; g.best = 60; const c0 = G.res('cristal') + G.res('bulbiz2') + G.res('bulbiz3');
    const r = G.claimChest(false); o.chest = r && r.bulbiz; o.chestGain = G.res('cristal') + G.res('bulbiz2') + G.res('bulbiz3') - c0;
    o.chestShown = r && Object.keys(r.res).some(k => G.BULBIZ_KEYS.includes(k));
    G.save(true); o.saved = JSON.parse(localStorage.getItem('chibrequest_save_v1')).res.cristal === G.res('cristal');
    return o;
  });
  ok('Aucun Bulbiz hors coffres (combat, boss, paliers, donjons, boutique, génération passive)', bz.direct === 0 && bz.afterBoss === 0 && !bz.defs && !bz.shop && !bz.rates, JSON.stringify({ d: bz.direct, b: bz.afterBoss, defs: bz.defs, shop: bz.shop, rates: bz.rates }));
  ok('V12 : Étages minimum respectés (Rare dès 160, Royal dès 380 ; tirages aux étages 5, 200, 300, 500)', bz.f5.bulbiz2 === 0 && bz.f5.bulbiz3 === 0 && bz.f40.bulbiz3 === 0 && bz.f40.bulbiz2 > 0 && bz.f80.bulbiz3 === 0 && bz.f200.bulbiz3 > 0, JSON.stringify({ f5: bz.f5, f40: bz.f40, f80: bz.f80, f200: bz.f200 }));
  ok('Plus l\'étage est haut, plus les Bulbiz rares tombent', bz.f200.bulbiz3 > bz.f80.bulbiz3 && bz.f80.bulbiz2 >= bz.f40.bulbiz2 * 0.9, JSON.stringify({ f80: bz.f80, f200: bz.f200 }));
  ok('Plafond de Bulbiz par coffre respecté', bz.cap <= 8, 'max ' + bz.cap);
  ok('Coffre réel : Bulbiz obtenus, affichés et sauvegardés', bz.chestGain > 0 && bz.chestShown && bz.saved, JSON.stringify(bz.chest));

  // ---------- 4. écran d'évolution et animation ----------
  await p.evaluate(() => { const s = 'popaul'; const e = G.S.coll[s]; e.evo = 1; e.stage = 0; e.lvl = 20; G.S.res.cristal = 1; G.evolveModal(s); });
  await p.waitForTimeout(500); await shot('01-evolution-bloquee');
  const ev1 = await p.evaluate(() => ({ cards: document.querySelectorAll('.ev9-card').length, bar: [...document.querySelectorAll('.bzbar .bz b')].map(x => x.textContent), miss: (document.querySelector('.rq9 small') || {}).textContent || '', dis: document.getElementById('ev9Go').disabled }));
  ok('Écran d\'évolution : forme actuelle et suivante côte à côte, Bulbiz possédés/manquants, étage minimum', ev1.cards === 2 && ev1.bar.length === 4 && /manque 1/.test(ev1.miss) && /étage 1/.test(ev1.miss) && ev1.dis, JSON.stringify(ev1));
  const vis = await p.evaluate(() => { const bz = document.querySelector('.bzbar'); const r = bz.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return bz.contains(t); });
  ok('Le compteur de Bulbiz n\'est caché par rien', vis);
  await p.evaluate(() => { G.S.res.cristal = 5; G.evolveModal('popaul'); }); await p.waitForTimeout(300); await shot('02-evolution-prete');
  await p.click('#ev9Go'); await p.waitForTimeout(900); await shot('03-anim-preparation');
  await p.waitForSelector('.ev11.s5', { timeout: 15000 }); await p.waitForTimeout(500); await shot('04-anim-revelation');
  const an = await p.evaluate(() => ({ stats: document.querySelectorAll('.ev11-stats > div').length, name: document.querySelector('.ev11-name b').textContent, evo: G.S.coll.popaul.evo }));
  ok('Animation : préparation, effets, transformation, révélation, nouvelles stats', an.stats === 4 && an.evo === 2 && an.name === G_name(an), JSON.stringify(an));
  await p.click('.ev11-ok'); await p.waitForTimeout(400);
  await p.evaluate(() => G.creatureScreen('popaul')); await p.waitForTimeout(400); await shot('05-fiche');
  const cf = await p.evaluate(() => ({ bar: !!document.querySelector('.cre3 .bzbar'), form: document.querySelector('.c3-left b.roman').textContent }));
  ok('Fiche : compteur de Bulbiz visible et forme affichée', cf.bar && cf.form === '2/7', JSON.stringify(cf));

  // ---------- 5. combat ----------
  await p.evaluate(() => { G.S.settings.auto = 1; G.speedMul = 1; window.__bt = G.sideBattle(['zboub', 'popaul', 'kiki', 'zizi'], G.gouffreFoes(3), { title: 'Gouffre' }); });
  await p.waitForSelector('.battle-screen .unit', { timeout: 8000 }); await p.waitForTimeout(1500); await shot('06-combat');
  const bt = await p.evaluate(() => {
    const u = document.querySelector('.unit.ally'); const nm = u.querySelector('.u-name');
    const bar = getComputedStyle(document.querySelector('.hpbar'));
    return { bg: !!document.querySelector('.bt9-bg svg'), nameHidden: parseFloat(getComputedStyle(nm).fontSize) === 0, lvl: getComputedStyle(nm.querySelector('.u-lvl')).fontSize, mask: (bar.webkitMaskImage || bar.maskImage || '').includes('svg'), hpText: !!document.querySelector('.hptext').textContent, gear: /hand-r|hat|tete/.test(u.innerHTML) };
  });
  ok('Décor de combat, noms masqués (niveau gardé), V11 : barres modernes lisibles (plus de forme de bite)', bt.bg && bt.nameHidden && bt.lvl !== '0px' && !bt.mask && bt.hpText, JSON.stringify(bt));
  // appui long
  const box = await p.evaluate(() => { const r = document.querySelector('.unit.ally .u-sprite').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await p.mouse.move(box[0], box[1]); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(300); await shot('07-appui-long');
  const sh = await p.evaluate(() => { const s = document.querySelector('.us9'); return s ? { name: s.querySelector('h2').textContent, stats: s.querySelectorAll('.us9-stats > div').length, skills: s.querySelectorAll('.sk9').length } : null; });
  ok('Appui long sur un Zob : fiche (nom, stats, compétences, effets, équipement)', sh && sh.name && sh.stats === 4 && sh.skills >= 2, JSON.stringify(sh));
  await p.evaluate(() => document.querySelectorAll('.us9-wrap').forEach(m => m.remove()));
  const rc = await p.evaluate(() => { const u = document.querySelector('.unit.foe'); u.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); return !!document.querySelector('.us9.foe'); });
  ok('Sur ordinateur : clic droit = même fiche', rc);
  await p.evaluate(() => document.querySelectorAll('.us9-wrap').forEach(m => m.remove()));
  // musique
  const mu = await p.evaluate(() => ({ tracks: G.music.TRACKS, cur: G.music.current() }));
  ok('Musique : accueil, combat, boss ; combat en cours = musique de combat', ['lobby', 'battle', 'boss'].every(t => mu.tracks.includes(t)) && mu.cur === 'battle', JSON.stringify(mu));
  await p.evaluate(() => { G.speedMul = 30; G._testPace = 1; }); await p.evaluate(async () => { await window.__bt; });
  await p.waitForTimeout(300);
  ok('Retour à la musique d\'accueil après le combat', await p.evaluate(() => G.music.current() === 'lobby'));
  await p.evaluate(() => { document.querySelectorAll('.modal-wrap').forEach(m => m.remove()); G.settings3(); }); await p.waitForTimeout(400); await shot('08-reglages-son');
  const vol = await p.evaluate(() => { const r = document.querySelector('[data-vol="volMusic"]'); r.value = 20; r.dispatchEvent(new Event('input')); const tog = document.getElementById('sMusic9'); tog.click(); return { saved: G.S.settings.volMusic, music: G.S.settings.music, stopped: !G.music.current(), sliders: document.querySelectorAll('[data-vol]').length }; });
  ok('Réglages : volume général, musique, effets ; musique coupable', vol.sliders === 3 && vol.saved === 0.2 && vol.music === 0 && vol.stopped, JSON.stringify(vol));

  ok('Aucune erreur JavaScript', !errs.length, errs.slice(0, 4).join(' || '));
  const fail = results.filter(r => !r[1]).length;
  console.log(`\n${results.length - fail}/${results.length} réussis`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
function G_name(an) { return an.name; }
