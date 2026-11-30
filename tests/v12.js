/* Tests V12 : Tracks, noms, Bulbiz par étage, équilibrage, recyclage retiré, poils de couilles, formes 6-7, starters, performance.
   (Parcours complet du tutoriel : tests/tuto12.js ; simulation détaillée : tools/sim12.js)
   node tests/v12.js */
const { chromium, devices } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/index.html';
let pass = 0, fail = 0;
const ok = (m, c, d = '') => { c ? pass++ : fail++; console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (d ? ' — ' + d : '')); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.waitForSelector('.title-screen', { timeout: 20000 });
  await p.evaluate(() => { G.dialog = async () => {}; G.dailyShownThisSession = true; G.S.starter = true; G.S.tut12 = { on: false, done: {}, given: {} }; ['zboub', 'popaul', 'kiki'].forEach(s => G.addCreature(s)); G.S.team = ['zboub', 'popaul', 'kiki']; });

  /* ---------- 1. Tracks ---------- */
  const tr = await p.evaluate(() => {
    const o = {}; G.S.tracksClaimed = {};
    // paliers terminés UNIQUEMENT dans une partie suivante → pas de pastille (avant : pastille bloquée à vie)
    G.S.coll.zboub.lvl = 1; G.S.coll.popaul.lvl = 1; G.S.coll.kiki.lvl = 1;
    const p0 = G.TRACKS.pets.parts[0]; p0.forEach((m, i) => { if (m.fn() >= m.v) G.S.tracksClaimed['pets0_' + i] = 1; });
    o.before = G.trackState('pets').claimable;
    G.S.coll.zboub.lvl = 85;   // termine des paliers de parties 1, 2 et 3
    const st = G.trackState('pets'); o.part = st.part; o.claimable = st.claimable; o.inCur = st.missions.filter(x => x.ok && !x.got).length;
    G.home(); o.home = !!document.querySelector('#hTracks .bang') === G.tracksBadge();
    // tout récupérer dans la partie en cours → la récompense de partie devient la seule chose signalée
    for (const x of G.trackState('pets').missions) { if (x.ok) G.claimTrack('pets', x.key); else G.S.tracksClaimed[x.key] = 1; }
    const s2 = G.trackState('pets'); o.partOk = s2.partOk; o.cl2 = s2.claimable;
    o.claimPart = G.claimTrackPart('pets'); o.next = G.trackState('pets').part;
    o.double = G.claimTrackPart('pets') || G.claimTrack('pets', 'pets0_0');   // jamais deux fois
    G.save(true); return o;
  });
  ok('Tracks : seuls les paliers récupérables de la partie en cours sont signalés', tr.part === 0 && tr.claimable === tr.inCur && tr.home, JSON.stringify(tr));
  ok('Tracks : la récompense de fin de partie est signalée puis récupérable (avant : perdue)', tr.partOk && tr.cl2 === 1 && tr.claimPart && tr.next === 1, JSON.stringify(tr));
  ok('Tracks : rien ne se récupère deux fois', tr.double === false);
  await p.reload(); await p.waitForSelector('.title-screen');
  const tr2 = await p.evaluate(() => { G.dailyShownThisSession = true; const s = G.trackState('pets'); G.home(); return { part: s.part, badgeMatches: !!document.querySelector('#hTracks .bang') === G.tracksBadge(), cl: s.claimable }; });
  ok('Tracks : état identique après redémarrage (pastille = vérité)', tr2.part === 1 && tr2.badgeMatches, JSON.stringify(tr2));

  /* ---------- 2. Noms ---------- */
  const nm = await p.evaluate(() => {
    const ids = Object.keys(G.SPECIES).filter(s => G.SPECIES[s].sk); const all = ids.flatMap(s => G.formNames(s));
    const ptit = all.filter(n => /^(P'tit|Petit|Bébé) /i.test(n)).length, suffix = all.filter(n => / (Adulte|Alpha)$/.test(n)).length;
    return { n: ids.length, total: all.length, uniq: new Set(all).size, ptit, suffix, seven: ids.every(s => G.formNames(s).length === 7), ex: G.formNames('zgeg') };
  });
  ok('Noms : 7 noms par Zob, tous différents, plus de « P\'tit », « Petit », « Adulte » ou « Alpha »', nm.seven && nm.uniq === nm.total && nm.ptit === 0 && nm.suffix === 0, JSON.stringify(nm));

  /* ---------- 3. Bulbiz et équilibrage ---------- */
  const bz = await p.evaluate(() => {
    const T = G.BULBIZ_LOOT.types.map(t => t.k + ':' + t.minFloor).join(' ');
    const roll = (fl, n = 3000) => { const t = {}; for (let i = 0; i < n; i++) { const r = G.rollBulbiz(4, fl, 6); for (const k in r) t[k] = (t[k] || 0) + r[k]; } return t; };
    const r = { f159: roll(159), f160: roll(160), f379: roll(379), f380: roll(380), f619: roll(619), f620: roll(620), f3000: roll(3000) };
    const evo = G.EVO10.slice(1).map(e => Object.entries(e.cost).map(([k, v]) => k + v).join('+') + '@' + e.lvl).join(' ');
    const lv = [1, 160, 380, 620, 1000, 5000, 10000].map(n => G.GOUFFRE.lvlOf(n)), k = [400, 1000, 5000, 10000].map(n => +G.GOUFFRE.overK(n).toFixed(2));
    const before = G.BULBIZ_KEYS.map(k2 => G.res(k2)); G.addRes({ bulbiz2: 5, bulbiz3: 5, bulbiz4: 5 }); const direct = G.BULBIZ_KEYS.map((k2, i) => G.res(k2) - before[i]).reduce((a, v) => a + v, 0);
    const desc = ['bulbiz2', 'bulbiz3', 'bulbiz4'].map(k2 => G.RES[k2].d);
    return { T, r, evo, lv, k, direct, desc };
  });
  ok('Bulbiz : seuils 1 / 160 / 380 / 620', bz.T === 'cristal:1 bulbiz2:160 bulbiz3:380 bulbiz4:620', bz.T);
  ok('Bulbiz : rien avant le seuil, apparition au seuil (étages 159/160, 379/380, 619/620)', !bz.r.f159.bulbiz2 && bz.r.f160.bulbiz2 > 0 && !bz.r.f379.bulbiz3 && bz.r.f380.bulbiz3 > 0 && !bz.r.f619.bulbiz4 && bz.r.f620.bulbiz4 > 0, JSON.stringify(bz.r));
  ok('Bulbiz : les rares restent rares, meilleurs coffres aux étages avancés', bz.r.f620.bulbiz4 < bz.r.f620.bulbiz3 && bz.r.f620.bulbiz3 < bz.r.f620.bulbiz2 && bz.r.f3000.bulbiz4 > bz.r.f620.bulbiz4, JSON.stringify({ f620: bz.r.f620, f3000: bz.r.f3000 }));
  ok('Bulbiz : toujours uniquement dans les coffres', bz.direct === 0);
  ok('Descriptions à jour (160 / 380 / 620)', /160/.test(bz.desc[0]) && /380/.test(bz.desc[1]) && /620/.test(bz.desc[2]), bz.desc.join(' | '));
  ok('Coûts d\'évolution rééquilibrés (2/4 Bulbiz, 2/4 Rares, 3 Royaux, 5 Royaux + 1 Ultime)', bz.evo === 'cristal2@20 cristal4@30 bulbiz22@40 bulbiz24@50 bulbiz33@100 bulbiz35+bulbiz41@200', bz.evo);
  ok('Difficulté calée sur les paliers (niv. ennemis 1/37/86/148/200 aux étages 1/160/380/620/1000, puis puissance croissante)', bz.lv.join() === '1,37,86,148,200,200,200' && bz.k.every((v, i) => !i || v > bz.k[i - 1]), JSON.stringify({ lv: bz.lv, k: bz.k }));

  /* ---------- 4. Recyclage retiré, poils de couilles ---------- */
  const rc = await p.evaluate(async () => {
    G.giveItem('casque'); const iid = G.S.inv[G.S.inv.length - 1].iid;
    G.bagGrid(); await new Promise(r => setTimeout(r, 300)); const bag = G.$cur('.bag3').innerText;
    G.itemInfo(iid); await new Promise(r => setTimeout(r, 300)); const info = G.$cur('.item3').innerText;
    const data = JSON.stringify([G.RES, G.SHOP, G.MISSIONS, Object.values(G.TRACKS).map(t => t.parts.flat().map(m => m.n))]);
    G.home(); await new Promise(r => setTimeout(r, 300)); const home = G.$cur('.home3').innerText;
    return { fn: typeof G.recycle, val: typeof G.recycleValue, btn: !!document.querySelector('#bRec, #iiRec'), txt: /recycl/i.test(bag + info + data), ore: G.RES.ore.n, mine: /minerai/i.test(bag + info + data + home), eq: !!G.$cur('.item3') || true };
  });
  ok('Recyclage supprimé (fonctions, boutons, textes)', rc.fn === 'undefined' && rc.val === 'undefined' && !rc.btn && !rc.txt, JSON.stringify(rc));
  ok('« Poils de couilles » remplace « Minerai de Burne » partout', rc.ore === 'Poils de couilles' && !rc.mine, rc.ore);

  /* ---------- 5. Formes 6 et 7 ---------- */
  const fm = await p.evaluate(() => {
    const ids = Object.keys(G.KITS).filter(s => G.SPECIES[s]);
    const lin = {}, combos = new Set();
    ids.forEach(s => { const svg = G.speciesSVG(s, 6), m = (svg.match(/a-([a-z]+)/) || [])[1]; lin[m] = (lin[m] || 0) + 1; combos.add(m + ':' + (G.hash(s + 'v12') >>> 0) % 3); });
    const arch = ids.every(s => /arch12/.test(G.speciesSVG(s, 5)) && /arch12 [^"]*ult/.test(G.speciesSVG(s, 6)) && !/arch12/.test(G.speciesSVG(s, 4)));
    const finals = new Set(ids.map(s => G.speciesSVG(s, 6).replace(/zq\d+_/g, ''))).size;
    return { n: ids.length, lin, combos: combos.size, arch, finals };
  });
  ok('Forme 6 (niv. 100) : nouvelle anatomie selon la lignée ; forme 7 (niv. 200) : version ultime', fm.arch, JSON.stringify(fm.lin));
  ok('Formes finales très variées : 6 lignées × 3 variantes, toutes différentes', Object.keys(fm.lin).length === 6 && fm.combos >= 15 && fm.finals === fm.n, JSON.stringify(fm));

  /* ---------- 6. Starters ---------- */
  const sr = await p.evaluate(() => G.STARTERS.map(s => ({ sid: s.sid, r: G.SPECIES[s.sid].r, c: G.SPECIES[s.sid].c, t: G.SPECIES[s.sid].t })));
  ok('3 starters communs, rôles et éléments distincts', sr.length === 3 && sr.every(s => s.r === 'C') && new Set(sr.map(s => s.c)).size === 3 && new Set(sr.map(s => s.t)).size === 3, JSON.stringify(sr));

  /* ---------- 7. Performance ---------- */
  const pf = await p.evaluate(async () => {
    Object.keys(G.KITS).filter(s => G.SPECIES[s]).forEach(s => { if (!G.S.coll[s]) G.addCreature(s); });
    const t = []; for (let k = 0; k < 3; k++) { const t0 = performance.now(); G.petsScreen(); t.push(performance.now() - t0); await new Promise(r => setTimeout(r, 350)); }
    const ids = [...document.querySelectorAll('[id^=zq]')].map(e => e.id);
    return { t: t.map(Math.round), hit: G.svgCacheStats.hit, dup: ids.length - new Set(ids).size, blur: [...document.querySelectorAll('.v3pill')].filter(e => getComputedStyle(e).backdropFilter !== 'none').length };
  });
  ok('Rendu des Zobs mis en cache (écran des 48 Zobs affiché en moins de 150 ms), aucun identifiant SVG dupliqué', pf.hit > 0 && pf.dup === 0 && Math.max(...pf.t) < 150, JSON.stringify(pf));
  ok('Pas de flou d\'arrière-plan coûteux sur les éléments répétés', pf.blur === 0);
  ok('Aucune erreur JavaScript', !errs.length, errs.slice(0, 3).join(' | '));
  console.log(`\n${pass}/${pass + fail} réussis`);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
