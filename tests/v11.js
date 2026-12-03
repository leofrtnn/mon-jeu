/* Tests V11 : combats enchaînés, quitter un combat, barres, décors de zone, icônes, gestes, évolutions, objets, son.
   node tests/v11.js */
const { chromium, devices } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/index.html';
let pass = 0, fail = 0;
const ok = (m, c, d = '') => { c ? pass++ : fail++; console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (d ? ' — ' + d : '')); };

async function open(b, dev = 'iPhone 13') {
  const ctx = await b.newContext(typeof dev === 'string' ? { ...devices[dev] } : { viewport: dev });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.ctx = ctx;
  await p.goto(URL); await p.waitForSelector('.title-screen', { timeout: 20000 });
  await p.evaluate(() => {
    G.dialog = async () => {}; G.dailyShownThisSession = true; G._testPace = 1; G.S.tuto.battle = 1; G.S.tuto.ult = 1; G.S.starter = true;
    ['zboub', 'popaul', 'kiki', 'zizi'].forEach(s => { if (!G.S.coll[s]) G.addCreature(s); const e = G.S.coll[s]; e.evo = 5; e.stage = 4; e.lvl = 100; });
    G.S.team = ['zboub', 'popaul', 'kiki', 'zizi'];
  });
  return p;
}
const touchSwipe = async (p, dx, y = 420) => {
  const c = await p.ctx.newCDPSession(p); const x0 = dx < 0 ? 320 : 70;
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y }] });
  for (let i = 1; i <= 6; i++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + dx * i / 6, y: y + i }] });
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(600);
};

(async () => {
  const b = await chromium.launch();
  const p = await open(b);

  /* ---------- 1. combat automatique enchaîné ---------- */
  await p.evaluate(() => {
    G.speedMul = 3; const g = G.gouffreState(); g.lvl = 1; g.best = 0; G.S.gems = 0;
    window.__wins = {}; const w = G.gouffreWin; G.gouffreWin = function (n) { window.__wins[n] = (window.__wins[n] || 0) + 1; return w.apply(this, arguments); };
    window.__starts = 0; const sb = G.startBattle; G.startBattle = function () { window.__starts++; return sb.apply(this, arguments); };
    G.gouffreFight(G.home);
  });
  await p.click('#tAuto');
  let team = 0, itl = 0; const t0 = Date.now();
  while (Date.now() - t0 < 90000) { await p.waitForTimeout(250); if (await p.$('#screen > .team3:not(.leaving)')) team++; if (await p.$('.itl11')) itl++; if (await p.evaluate(() => G.S.gouffre.lvl) >= 6) break; }
  const ch = await p.evaluate(() => ({ lvl: G.S.gouffre.lvl, wins: window.__wins, starts: window.__starts, badge: !!document.querySelector('#bChain') }));
  ok('Combat auto : les étages s\'enchaînent sans revenir à l\'écran d\'équipe', ch.lvl >= 6 && team === 0, JSON.stringify({ lvl: ch.lvl, team }));
  ok('Entre deux combats : résultat affiché (entracte) puis combat suivant', itl > 0);
  ok('Récompenses jamais distribuées deux fois, aucun combat en double', Object.values(ch.wins).every(v => v === 1) && ch.starts - Object.keys(ch.wins).length <= 1 && ch.starts >= Object.keys(ch.wins).length, JSON.stringify(ch));
  ok('Indicateur « enchaîné » visible pendant le combat', ch.badge);
  // ARRÊTER pendant l'entracte : l'enchaînement s'arrête et on choisit la suite
  await p.waitForSelector('.itl11', { timeout: 40000 });
  await p.click('.itl11 [data-a="stop"]'); await p.waitForSelector('.modal-wrap', { timeout: 6000 });
  const btns = await p.$$eval('.modal-wrap button', bs => bs.map(x => x.textContent.trim()));
  ok('Arrêt de l\'enchaînement : choix Étage suivant / Enchaîner / Équipe / Retour', btns.includes('Étage suivant') && btns.some(t => /quipe/.test(t)), btns.join(' | '));
  const lv0 = await p.evaluate(() => G.S.gouffre.lvl);
  await p.click('.modal-wrap button >> text=Étage suivant');
  await p.waitForSelector('#bQuit', { timeout: 10000 });
  ok('« Étage suivant » lance directement le combat (sans écran d\'équipe)', !(await p.$('#screen > .team3:not(.leaving)')) && await p.evaluate((l) => G.BATTLE && !G.BATTLE.over && G.S.gouffre.lvl === l, lv0));

  /* ---------- 2. quitter un combat ---------- */
  await p.evaluate(() => { G.speedMul = 1; });
  await p.click('#bQuit'); await p.waitForSelector('.modal-wrap'); await p.waitForTimeout(900);
  const h1 = await p.evaluate(() => G.BATTLE.units.map(u => u.hp + ':' + u.gauge.toFixed(0)).join()); await p.waitForTimeout(1500);
  const h2 = await p.evaluate(() => G.BATTLE.units.map(u => u.hp + ':' + u.gauge.toFixed(0)).join());
  ok('Quitter : confirmation affichée et combat en pause pendant ce temps', h1 === h2 && await p.evaluate(() => G.BATTLE.paused === true));
  await p.click('.modal-wrap button >> nth=0'); await p.waitForTimeout(500);
  ok('Annuler : le combat reprend', await p.evaluate(() => !G.BATTLE.paused && !G.BATTLE.over));
  await p.click('#bQuit'); await p.waitForSelector('.modal-wrap'); await p.click('.modal-wrap button >> nth=1'); await p.waitForTimeout(1200);
  const q = await p.evaluate((l) => ({ over: G.BATTLE.over, quit: G.BATTLE.quit, lvl: G.S.gouffre.lvl === l, tries: G.S.gouffre.tries || 0, chain: G._chainOn, back: !document.querySelector('#screen > .battle-screen:not(.leaving)') }), lv0);
  ok('Confirmer : sortie propre (étage non franchi, aucune pénalité, enchaînement coupé, retour au menu)', q.over && q.quit && q.lvl && q.tries === 0 && !q.chain && q.back, JSON.stringify(q));
  await p.waitForTimeout(2000);
  ok('Aucun combat ne repart tout seul après la sortie', !(await p.$('#screen > .battle-screen:not(.leaving)')));
  // défaite : l'enchaînement s'arrête
  const def = await p.evaluate(async () => {
    const g = G.gouffreState(); g.lvl = 900; G.S.settings.auto = 1; G._chainOn = true; G.speedMul = 3;
    const e = G.S.coll.kiki; const lv = e.lvl; e.lvl = 1; e.evo = 1; e.stage = 0;
    G.alert = async () => 0; const pr = G.gouffreRun(['kiki'], G.home);
    await new Promise(r => { const iv = setInterval(() => { if (!G.BATTLE || G.BATTLE.over) { clearInterval(iv); r(); } }, 200); setTimeout(r, 60000); });
    await new Promise(r => setTimeout(r, 1500)); e.lvl = lv; e.evo = 5; e.stage = 4;
    return { chain: G._chainOn, lvl: g.lvl, team: !!document.querySelector('#screen > .team3:not(.leaving)') };
  });
  ok('Défaite : l\'enchaînement s\'arrête, retour à l\'équipe pour ajuster', !def.chain && def.lvl === 900 && def.team, JSON.stringify(def));

  /* ---------- 3. barres ---------- */
  const bars = await p.evaluate(async () => {
    G.creatureScreen('zboub'); await new Promise(r => setTimeout(r, 300));
    const xp = document.querySelector('.xp10 .bar11'), cs = getComputedStyle(xp);
    const masks = [...document.querySelectorAll('.hpbar, .gbar, .cm-bar, .bar11, .sp-bar')].filter(e => { const s = getComputedStyle(e); return (s.webkitMaskImage || s.maskImage || 'none') !== 'none'; }).length;
    const css = [...document.styleSheets].map(s => { try { return [...s.cssRules].map(r => r.cssText).join(''); } catch (e) { return ''; } }).join('');
    return { radius: parseFloat(cs.borderRadius), h: Math.round(xp.getBoundingClientRect().height), masks, biteVar: /--bite10|--bite-mask/.test(css) };
  });
  ok('Barres en forme de bite supprimées, barres arrondies modernes', bars.masks === 0 && !bars.biteVar && bars.radius >= 6 && bars.h >= 10, JSON.stringify(bars));
  await p.evaluate(() => { G.S.settings.auto = 0; G._chainOn = false; G.gouffreState().lvl = 31; G.gouffreRun(G.S.team, G.home); });
  await p.waitForSelector('.b-field .hpbar .hptext', { timeout: 10000 }); await p.waitForTimeout(800);
  const hb = await p.evaluate(() => { const h = document.querySelector('.b-field .hpbar'), t = h.querySelector('.hptext'), r = h.getBoundingClientRect(); return { txt: t.textContent, h: Math.round(r.height), rad: parseFloat(getComputedStyle(h).borderRadius), fs: parseFloat(getComputedStyle(t).fontSize) }; });
  ok('Barre de vie : épaisse, arrondie, chiffres lisibles', /\d+\s*\/\s*\d+/.test(hb.txt) && hb.h >= 13 && hb.rad >= 6 && hb.fs >= 10, JSON.stringify(hb));

  /* ---------- 4. décors de zone ---------- */
  const bg = await p.evaluate(async () => {
    const zb = document.querySelector('.battle-screen .zbg11'); const battle = zb && zb.className, vis = zb && getComputedStyle(zb).display !== 'none' && zb.getBoundingClientRect().height > 300;
    const B0 = G.BATTLE; B0.paused = true; B0.over = true; B0.resolve({ win: false, quit: true });
    await new Promise(r => setTimeout(r, 400));
    const zones = [1, 11, 21, 31, 41].map(n => G.zoneOf(n));
    const svgs = new Set([0, 1, 2, 3, 4].map(z => G.zoneBG(z, 'lobby').replace(/id="[^"]+"|url\(#[^)]+\)/g, ''))).size;
    G.gouffreState().lvl = 35; G.home(); const home = document.querySelector('.home3 .zbg11');
    G.bagGrid(); const menu = document.querySelector('.bag3 .zbg11');
    const sky = (G.ZONE_PAL || []).map(z => z.sky[0]);
    return { battle, vis, zones, svgs, home: home && home.className, menu: !!menu, sky };
  });
  ok('Décor de combat de la zone de l\'étage, visible', /zbg11 z3 m-battle/.test(bg.battle) && bg.vis, bg.battle);
  ok('5 zones, 5 décors différents (lobby, menus, combats)', bg.zones.join() === '0,1,2,3,4' && bg.svgs === 5 && /z3 m-lobby/.test(bg.home) && bg.menu, JSON.stringify(bg));
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  ok('Décors lumineux (ciel clair dans chaque zone)', bg.sky.length === 5 && bg.sky.every(c => lum(c) > 0.7), bg.sky.map(c => lum(c).toFixed(2)).join(' '));

  /* ---------- 5. icônes ---------- */
  const ic = await p.evaluate(() => {
    const css = document.getElementById('icons-css').textContent, n = Object.keys(G.ICONS).length;
    const white = (css.match(/stroke%3D%22%23fff%22%20stroke-width%3D%223.4%22/g) || []).length;
    const black = (css.match(/%2323153f/g) || []).length;
    const bad = Object.keys(G.ICONS).filter(k => { const m = css.match(new RegExp('\\.ic-' + k + '\\{background-image:url\\("data:image/svg\\+xml,([^"]+)"\\)')); if (!m) return true; return !!new DOMParser().parseFromString(decodeURIComponent(m[1]), 'image/svg+xml').querySelector('parsererror'); });
    return { n, white, black, bad, shop: !!document.querySelector('.v3nav [data-nav="shop"] .ic-shop') };
  });
  ok('Toutes les icônes : contour blanc, plus de contour presque noir, SVG valides', ic.white >= ic.n && ic.black === 0 && !ic.bad.length, JSON.stringify(ic));
  ok('Barre du bas : vraie icône de boutique', ic.shop);

  /* ---------- 6. gestes ---------- */
  await p.evaluate(() => { G.giveItem('casque'); G.bagGrid(); }); await p.waitForTimeout(400);
  await touchSwipe(p, -220);
  const s1 = await p.evaluate(() => (document.querySelector('.bagtab10 .on') || {}).textContent);
  await touchSwipe(p, 220); await touchSwipe(p, 220);
  const s2 = await p.evaluate(() => [...document.querySelectorAll('#screen > .screen')].pop().className);
  ok('Glisser : change d\'onglet (Objets → Ressources), puis de page (Sac → Boutique)', s1 === 'RESSOURCES' && /shop3/.test(s2), s1 + ' / ' + s2);
  await p.evaluate(() => G.bagGrid()); await p.waitForTimeout(400);
  const c0 = await p.evaluate(() => document.querySelector('.bagtab10 .on').textContent);
  const cv = await p.ctx.newCDPSession(p);
  await cv.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 300 }] });
  for (let i = 1; i <= 6; i++) await cv.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200 + i * 4, y: 300 - i * 40 }] });
  await cv.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(500);
  ok('Geste vertical : ne change pas d\'onglet (défilement normal)', await p.evaluate(() => document.querySelector('.bagtab10 .on').textContent) === c0);
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(500);
  ok('Ordinateur : flèches du clavier pour changer de page', await p.evaluate(() => /shop3/.test([...document.querySelectorAll('#screen > .screen')].pop().className)));
  await p.evaluate(() => { G.S.settings.auto = 0; G._chainOn = false; G.gouffreRun(G.S.team, G.home); }); await p.waitForSelector('#bQuit'); await touchSwipe(p, -220, 300);
  ok('Pas de glissement pendant un combat', await p.evaluate(() => !!G.BATTLE && !G.BATTLE.over));
  await p.evaluate(() => { const B = G.BATTLE; B.paused = true; B.over = true; B.resolve({ win: false, quit: true }); G.home(); }); await p.waitForTimeout(400);

  /* ---------- 7. évolutions ---------- */
  const mt = await p.evaluate(() => {
    const ids = Object.keys(G.KITS).filter(s => G.SPECIES[s]);
    // V13 : plus de familles partagées — chaque Zob a sa propre recette
    const lines = {}; ids.forEach(s => { if (G.Z13[s]) lines[s] = 1; });
    const lv = [0, 1, 2, 3, 4, 5, 6].map(f => (G.speciesSVG('zgeg', f).match(/ f(\d)/) || [])[1]).join();
    const grow = ids.every(s => { const L = [0, 1, 2, 3, 4, 5, 6].map(f => G.speciesSVG(s, f, { plain: true }).replace(/zq\d+_/g, '')); return new Set(L).size === 7 && /ult/.test(L[6]); });
    return { lines, lv, grow, n: ids.length };
  });
  ok('Une lignée propre à chaque Zob (aucune famille partagée)', Object.keys(mt.lines).length === mt.n, JSON.stringify(Object.keys(mt.lines).length));
  ok('La silhouette se transforme à chaque forme', mt.lv === '0,1,2,3,4,5,6' && mt.grow, JSON.stringify({ lv: mt.lv, grow: mt.grow }));
  await p.evaluate(() => { G.addCreature('zgeg'); const e = G.S.coll.zgeg; e.stage = 6; e.evo = 7; window.__evo = G.evoAnim('zgeg', 5, 6, { hp: 100, atk: 10, def: 10, spd: 10 }, { hp: 150, atk: 14, def: 12, spd: 11 }); });
  await p.waitForSelector('.ev11.s2', { timeout: 4000 });
  const ev2 = await p.evaluate(() => ({ ult: document.querySelector('.ev11').classList.contains('ult'), banner: document.querySelector('.ev11-banner').textContent, music: G.music.wanted() }));
  await p.waitForSelector('.ev11.s5', { timeout: 15000 });
  const ev5 = await p.evaluate(() => ({ name: document.querySelector('.ev11-name b').textContent, expect: G.formNames('zgeg')[6], stats: document.querySelectorAll('.ev11-stats > div').length }));
  ok('Évolution : préparation, métamorphose, explosion, révélation, statistiques', ev5.stats === 4 && ev5.name === ev5.expect, JSON.stringify(ev5));
  ok('Forme 7 : mise en scène spéciale « FORME ABSOLUE » et musique d\'évolution', ev2.ult && /ABSOLUE/.test(ev2.banner) && ev2.music === 'evolve', JSON.stringify(ev2));
  await p.click('.ev11-ok'); await p.waitForTimeout(400);

  /* ---------- 8. objets ---------- */
  const it = await p.evaluate(() => {
    const by = {}; for (const k in G.ITEMS) { const r = G.ITEMS[k].r; by[r] = by[r] || G.ITEMS[k].ico; }
    return { C: /fly11i/.test(by.C), R: />TOP</.test(by.R), E: /spin10/.test(by.E) && /M50 8 L 87 29/.test(by.E), L: /C 14 -22 34 -26 44 -18/.test(by.L), M: /eyes11i/.test(by.M), all: Object.values(G.ITEMS).every(i => /iart11/.test(i.ico)) };
  });
  ok('Objets : chaque rareté a son propre élément de dessin (mouche, autocollant, gemmes, ailes, yeux vivants)', it.C && it.R && it.E && it.L && it.M && it.all, JSON.stringify(it));

  /* ---------- 9. son ---------- */
  const au = await p.evaluate(async () => {
    const tracks = G.music.TRACKS.slice();
    G.home(); const a = G.music.wanted(); G.bagGrid(); const m = G.music.wanted();
    G.settings3(); await new Promise(r => setTimeout(r, 200));
    const toggles = ['#sMute11', '#sSfx11', '#sMusic9'].map(s => !!document.querySelector(s)), sliders = document.querySelectorAll('.vol9 [data-vol]').length;
    document.querySelector('#sMute11').click(); const muted = G.S.settings.sound === 0 && G.S.settings.music === 0;
    document.querySelector('#sMute11').click(); const back = G.S.settings.sound === 1 && G.S.settings.music === 1;
    const names = ['click', 'swipe', 'hit', 'crit', 'magic', 'heal', 'chest', 'rare', 'newzob', 'evolve', 'win', 'lose', 'boss', 'item'];
    let err = null; try { names.forEach(n => G.sfx(n)); } catch (e) { err = e.message; }
    return { tracks, a, m, toggles, sliders, muted, back, sfx: names.every(n => G.SFX_NAMES.includes(n)), err };
  });
  ok('6 ambiances musicales (accueil, menus, combat, boss, évolution, récompense)', au.tracks.join() === 'lobby,menu,battle,boss,evolve,reward', au.tracks.join());
  ok('Musique selon l\'écran : accueil = lobby, menus = menu', au.a === 'lobby' && au.m === 'menu', au.a + ' / ' + au.m);
  ok('Réglages : volume musique, effets, général, couper tout le son', au.toggles.every(Boolean) && au.sliders === 3 && au.muted && au.back, JSON.stringify(au));
  ok('Effets sonores dédiés (clic, glissement, coups, soins, coffre, objet rare, nouveau Zob, évolution...)', au.sfx && !au.err);

  ok('Aucune erreur JavaScript', !p.errs.length, p.errs.slice(0, 3).join(' | '));

  /* ---------- 10. ordinateur ---------- */
  const d = await open(b, { width: 1280, height: 800 });
  await d.evaluate(() => { G.giveItem('casque'); G.bagGrid(); }); await d.waitForTimeout(400);
  await d.mouse.move(900, 450); await d.mouse.down(); for (let i = 1; i <= 8; i++) await d.mouse.move(900 - i * 30, 452); await d.mouse.up(); await d.waitForTimeout(500);
  ok('Ordinateur : glisser à la souris change d\'onglet', await d.evaluate(() => (document.querySelector('.bagtab10 .on') || {}).textContent) === 'RESSOURCES');
  ok('Aucune erreur JavaScript (ordinateur)', !d.errs.length, d.errs.slice(0, 3).join(' | '));

  console.log(`\n${pass}/${pass + fail} réussis`);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
