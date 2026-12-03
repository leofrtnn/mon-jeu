/* Tests V10 : 7 formes, Bulbiz (4 types), 10 000 étages, renommage, accueil, barres, objets, invocation.
   (Comptes et classement en ligne : tests/online10.js, avec le vrai serveur.)
   node tests/v10.js */
const { chromium, devices } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/index.html';
let pass = 0, fail = 0;
const ok = (m, c, d = '') => { c ? pass++ : fail++; console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (d ? ' — ' + d : '')); };

async function open(b, dev) {
  const ctx = await b.newContext(typeof dev === 'string' ? { ...devices[dev] } : { viewport: dev, isMobile: false });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(URL); await p.waitForSelector('.title-screen', { timeout: 20000 });
  await p.evaluate(() => {
    G.dialog = async () => {}; G.dailyShownThisSession = true; G._testPace = 1; G.S.tuto.battle = 1;
    ['zboub', 'popaul', 'kiki', 'zizi', 'lavazob'].forEach(s => { if (!G.S.coll[s]) G.addCreature(s, { lvl: 30 }); });
    G.S.team = ['zboub', 'popaul', 'kiki', 'zizi']; G.S.starter = true;
  });
  return p;
}

(async () => {
  const b = await chromium.launch();
  const p = await open(b, 'iPhone 13');

  /* ---------- 1. sept formes ---------- */
  const f = await p.evaluate(() => {
    const ids = Object.keys(G.KITS).filter(s => G.SPECIES[s]);
    const per = ids.every(s => new Set([0, 1, 2, 3, 4, 5, 6].map(i => G.speciesSVG(s, i).replace(/id="[^"]+"|url\(#[^)]+\)|c\d+/g, ''))).size === 7);
    const names = ids.every(s => G.formNames(s).length === 7 && new Set(G.formNames(s)).size === 7);
    const morph = ids.filter(s => { const a = G.formLook(s, 0), z = G.formLook(s, 6); return a.head !== z.head || a.shaft !== z.shaft || a.legs !== z.legs || (z.heads || 1) > 1; }).length;
    const f6 = ids.every(s => { const l = G.formLook(s, 5); return l.tier === 6 && (l.wings10 || l.halo10); });
    const f7 = ids.every(s => { const l = G.formLook(s, 6); return l.tier === 7 && l.ex.includes('stars'); });
    const finals = new Set(ids.map(s => JSON.stringify([G.formLook(s, 6).head, G.formLook(s, 6).shaft, G.formLook(s, 6).legs, G.formLook(s, 6).wingType, G.formLook(s, 6).heads, G.formLook(s, 6).h]))).size;
    const shapes = { heads: new Set(ids.map(s => G.formLook(s, 6).head)).size, shafts: new Set(ids.map(s => G.formLook(s, 6).shaft)).size, legs: new Set(ids.map(s => G.formLook(s, 6).legs)).size, wings: new Set(ids.map(s => G.formLook(s, 6).wingType)).size };
    const notRecolor = ids.every(s => G.Z13[s] && new RegExp('z13-' + s + ' f5').test(G.speciesSVG(s, 5)) && /z13[^"]* f6 ult/.test(G.speciesSVG(s, 6)));   // V13 : lignée dessinée pour ce Zob
    return { n: ids.length, per, names, morph, f6, f7, finals, shapes, notRecolor, max: G.maxStage('zboub'), evoMax: G.EVO_MAX };
  });
  ok('7 formes visuellement différentes pour chaque Zob, 7 noms', f.per && f.names && f.max === 6 && f.evoMax === 7, JSON.stringify({ n: f.n, per: f.per, names: f.names }));
  ok('Vraie transformation de silhouette (tête, corps, pattes) entre forme 1 et forme 7', f.morph === f.n, f.morph + '/' + f.n);
  ok('Forme 6 : palier 6 (ailes ou auréole) ; forme 7 : palier 7 ultime', f.f6 && f.f7);
  ok('Formes finales toutes différentes (variété de têtes, corps, pattes, ailes)', f.finals === f.n && f.shapes.heads >= 4 && f.shapes.shafts >= 4 && f.shapes.legs >= 3 && f.shapes.wings >= 4, JSON.stringify(f.shapes));
  ok('V12 : formes 6-7 = anatomie propre à la lignée (pas une simple recoloration)', f.notRecolor);

  /* ---------- 2. paliers de niveau ---------- */
  const caps = await p.evaluate(() => [1, 2, 3, 4, 5, 6, 7].map(evo => G.lvlCap({ evo })));
  ok('Plafonds par forme 20/30/40/50/100/200/200 (niveau max 200)', caps.join() === '20,30,40,50,100,200,200', caps.join());
  const gate = await p.evaluate(() => { const s = 'zizi', e = G.S.coll[s]; e.evo = 5; e.stage = 4; e.lvl = 99; G.S.res.bulbiz3 = 0; G.grantChest({ bulbiz3: 10, bulbiz4: 2 });
    const at99 = G.evoCheck(s).ok; e.lvl = 100; const c = G.evoCheck(s); const ok100 = c.ok; G.doEvolve(s); const after = [e.evo, e.stage, G.lvlCap(e)];
    e.lvl = 199; const at199 = G.evoCheck(s).ok; e.lvl = 200; const c7 = G.evoCheck(s); const b4 = G.res('bulbiz4'); G.doEvolve(s);
    return { at99, ok100, after, at199, items7: c7.items.map(i => i.k + ':' + i.need), spent4: b4 - G.res('bulbiz4'), final: [e.evo, e.stage] }; });
  ok('Forme 6 seulement au niveau 100, forme 7 seulement au niveau 200', !gate.at99 && gate.ok100 && gate.after.join() === '6,5,200' && !gate.at199 && gate.final.join() === '7,6', JSON.stringify(gate));
  ok('Forme 7 demande des Bulbiz Royaux ET un Bulbiz Ultime', gate.items7.join() === 'bulbiz3:5,bulbiz4:1' && gate.spent4 === 1, gate.items7.join());

  /* ---------- 3. Bulbiz ---------- */
  const bz = await p.evaluate(() => {
    const T = G.BULBIZ_LOOT.types.map(t => ({ k: t.k, n: G.RES[t.k].n, min: t.minFloor }));
    const roll = (fl) => { const t = {}; for (let i = 0; i < 3000; i++) { const r = G.rollBulbiz(5, fl, 8); for (const k in r) t[k] = (t[k] || 0) + r[k]; } return t; };
    const r = { f1: roll(1), f50: roll(200), f150: roll(450), f300: roll(700), f5000: roll(5000) };
    const before = G.BULBIZ_KEYS.map(k => G.res(k)); G.addRes({ cristal: 3, bulbiz2: 3, bulbiz3: 3, bulbiz4: 3 }); const direct = G.BULBIZ_KEYS.map((k, i) => G.res(k) - before[i]).reduce((a, v) => a + v, 0);
    const icons = new Set(G.BULBIZ_KEYS.map(k => G.ART[k] ? G.ART[k]().replace(/id="[^"]+"|url\(#[^)]+\)/g, '') : '')).size;
    return { T, r, direct, icons };
  });
  ok('4 types de Bulbiz, de plus en plus rares (Bulbiz, Rare, Royal, Ultime)', bz.T.length === 4 && bz.T.map(t => t.n).join() === 'Bulbiz,Bulbiz Rare,Bulbiz Royal,Bulbiz Ultime' && bz.T.every((t, i) => !i || t.min > bz.T[i - 1].min), JSON.stringify(bz.T));
  ok('4 illustrations distinctes', bz.icons === 4);
  ok('V12 : étage minimum par type (Bulbiz 1, Rare 160, Royal 380, Ultime 620 ; tirages aux étages 1, 200, 450, 700)', !bz.r.f1.bulbiz2 && !bz.r.f1.bulbiz3 && !bz.r.f1.bulbiz4 && bz.r.f50.bulbiz2 > 0 && !bz.r.f50.bulbiz3 && bz.r.f150.bulbiz3 > 0 && !bz.r.f150.bulbiz4 && bz.r.f300.bulbiz4 > 0, JSON.stringify(bz.r));
  ok('Meilleures chances aux étages élevés', (bz.r.f5000.bulbiz4 || 0) > (bz.r.f300.bulbiz4 || 0) && (bz.r.f5000.bulbiz3 || 0) > (bz.r.f150.bulbiz3 || 0), JSON.stringify({ f300: bz.r.f300, f5000: bz.r.f5000 }));
  ok('Aucun Bulbiz hors coffres', bz.direct === 0, 'reçus hors coffre : ' + bz.direct);

  /* ---------- 4. 10 000 étages ---------- */
  const fl = await p.evaluate(() => {
    const g = G.gouffreState(); g.best = 9999; g.lvl = 10000; const lv = G.GOUFFRE.lvlOf(10000);
    let foes = 0; try { foes = G.gouffreFoes(10000).length; } catch (e) { foes = -1; }
    const ks = [10, 100, 1000, 5000, 10000].map(n => G.GOUFFRE.overK(n)); const mono = ks.every((k, i) => !i || k >= ks[i - 1]) && ks.every(isFinite);
    const out = G.gouffreWin(10000, G.S.team); const after = [G.S.gouffre.best, G.S.gouffre.lvl]; G.gouffreWin(10001, G.S.team);
    return { lv, foes, mono, ks: ks.map(k => +k.toFixed(2)), after, after2: [G.S.gouffre.best, G.S.gouffre.lvl], maxed: out && out.maxed, fmt: G.floorFmt(10000) };
  });
  ok('Étage 10 000 atteignable, borné, ennemis générés, difficulté croissante', fl.after.join() === '10000,10000' && fl.after2.join() === '10000,10000' && fl.maxed && fl.foes > 0 && fl.mono && fl.lv === 200, JSON.stringify(fl));
  ok('Nombres lisibles (10 000)', fl.fmt === '10 000');

  /* ---------- 5. Goutte de sperme ---------- */
  const rn = await p.evaluate(async () => {
    const seen = []; const scan = () => { const t = document.body.innerText; if (/jus de zob|jus de sperme/i.test(t)) seen.push(document.querySelector('.screen').className); };
    for (const f of [() => G.home(), () => G.bagGrid(), () => G.trainingScreen(), () => G.creatureScreen('zboub'), () => G.hatchScreen(), () => G.shopScreen && G.shopScreen()]) { try { f(); } catch (e) { } await new Promise(r => setTimeout(r, 150)); scan(); }
    const data = JSON.stringify([G.RES, G.ITEMS, G.SHOP, G.MISSIONS || null]);
    return { name: G.RES.jus.n, seen, inData: /Jus de Zob|jus de sperme/i.test(data) };
  });
  ok('« Goutte de sperme » partout (données et écrans)', rn.name === 'Goutte de sperme' && !rn.seen.length && !rn.inData, JSON.stringify(rn));

  /* ---------- 6. objets, inventaire, barres ---------- */
  const it = await p.evaluate(async () => {
    const all = Object.keys(G.ITEMS); const framed = all.filter(k => /iart10/.test(G.ITEMS[k].ico)).length;
    ['casque', 'couronne', 'excalibite'].forEach(id => { try { G.giveItem(id); } catch (e) { } });
    G.bagGrid(); await new Promise(r => setTimeout(r, 200));
    const tabs = [...document.querySelectorAll('.bagtab10 button')].map(b => b.textContent);
    const card = document.querySelector('.igrid .icard'); const art = card && card.querySelector('.iart10'); const ar = art && art.getBoundingClientRect();
    document.querySelector('.bagtab10 button[data-bt="res"]').click(); const resVis = getComputedStyle(document.querySelector('.bag-res')).display !== 'none';
    return { all: all.length, framed, tabs, artW: ar ? Math.round(ar.width) : 0, resVis };
  });
  ok('Chaque objet a une illustration encadrée selon sa rareté', it.framed === it.all, it.framed + '/' + it.all);
  ok('Inventaire : onglets Objets / Ressources, illustrations bien visibles', it.tabs.length === 2 && it.artW >= 40 && it.resVis, JSON.stringify(it));
  const bars = await p.evaluate(async () => {
    G.creatureScreen('popaul'); await new Promise(r => setTimeout(r, 300));
    const el = document.querySelector('.xp10 .bar11'); const cs = getComputedStyle(el);
    return { radius: parseFloat(cs.borderRadius), mask: (cs.webkitMaskImage || cs.maskImage || 'none') !== 'none', pct: document.querySelector('.xp10 small').textContent };
  });
  ok('V11 : barre d\'expérience moderne et arrondie (barres en forme de bite retirées)', !bars.mask && bars.radius >= 6 && /MAX|%/.test(bars.pct), JSON.stringify(bars));

  /* ---------- 7. Bites à branler ---------- */
  const hs = await p.evaluate(async () => { G.S.eggs.mystere = 1; G.hatchScreen(); await new Promise(r => setTimeout(r, 300));
    return { odds: document.querySelectorAll('.odds10 span').length, pity: !!document.querySelector('.pity10 .bar11'), btn: !!document.getElementById('h1') }; });
  ok('Invocation : taux visibles et garantie en jauge', hs.odds >= 3 && hs.pity && hs.btn, JSON.stringify(hs));
  await p.evaluate(() => { void G.revealCreature('comete', { isNew: true, entry: { stage: 0 } }, 'Le sperme a donné...'); });
  await p.waitForSelector('.rv10 .rv-card', { timeout: 5000 });
  const rv = await p.evaluate(() => ({ r: document.querySelector('.rv10').className, stars: document.querySelector('.rv-stars').textContent.length, n: document.querySelector('.rv-n').textContent }));
  ok('Révélation du Zob : carte de rareté, étoiles, nom', /r-/.test(rv.r) && rv.stars >= 1 && rv.n.length > 1, JSON.stringify(rv));
  await p.evaluate(() => document.querySelectorAll('.modal-wrap').forEach(m => m.remove()));
  ok('Aucune erreur JavaScript (téléphone)', !p.errs.length, p.errs.slice(0, 3).join(' | '));

  /* ---------- 8. accueil : boutons, pastilles, colonne unique — plusieurs tailles d'écran ---------- */
  for (const dev of ['iPhone SE', 'iPhone 13', 'Pixel 7', { width: 1280, height: 800 }, { width: 768, height: 1024 }]) {
    const q = await open(b, dev); await q.evaluate(() => G.home()); await q.waitForTimeout(700);
    const L = await q.evaluate(() => {
      const vw = innerWidth, vh = innerHeight, out = { vw, vh };
      const r = [...document.querySelectorAll('.home3 .h3-side.r .hs')].map(e => e.getBoundingClientRect());
      out.oneCol = r.length > 0 && r.every(x => Math.abs((x.left + x.right) / 2 - (r[0].left + r[0].right) / 2) < 4);
      out.sideIn = [...document.querySelectorAll('.home3 .h3-side .hs, .home3 .h3-ava, .h3-top button')].every(e => { const x = e.getBoundingClientRect(); return x.left >= -1 && x.right <= vw + 1 && x.top >= -1 && x.bottom <= vh + 1; });
      const bangs = [...document.querySelectorAll('.home3 .bang')].filter(e => e.offsetParent);
      out.bangs = bangs.length;
      out.bangsIn = bangs.every(e => { const x = e.getBoundingClientRect(); if (x.left < 0 || x.right > vw || x.top < 0) return false; let a = e.parentElement; while (a && a !== document.body) { const cs = getComputedStyle(a); if (cs.overflow !== 'visible' || cs.overflowX !== 'visible') { const ar = a.getBoundingClientRect(); if (x.left < ar.left - 1 || x.right > ar.right + 1 || x.top < ar.top - 1 || x.bottom > ar.bottom + 1) return false; } a = a.parentElement; } return true; });
      const big = [...document.querySelectorAll('.home3 .h3-side .hs-ico')].map(e => e.getBoundingClientRect().width); out.icoMin = Math.round(Math.min(...big));
      const nav = document.querySelector('.v3nav').getBoundingClientRect(); out.navIn = nav.bottom <= vh + 1;
      const btns = [...document.querySelectorAll('.h3-btns .v3btn')].map(e => e.getBoundingClientRect()); out.btnsIn = btns.every(x => x.left >= 0 && x.right <= vw + 1 && x.bottom <= vh);
      out.hscroll = document.documentElement.scrollWidth > vw + 1;
      const t = [...document.querySelectorAll('.home3 .h3-side .hs')].map(e => e.getBoundingClientRect()); out.overlap = t.some((a, i) => t.some((c, j) => j > i && a.left < c.right - 2 && c.left < a.right - 2 && a.top < c.bottom - 2 && c.top < a.bottom - 2));
      return out;
    });
    const name = typeof dev === 'string' ? dev : dev.width + 'x' + dev.height;
    ok(`Accueil ${name} : colonne droite unique, boutons et pastilles visibles, rien ne déborde`, L.oneCol && L.sideIn && L.bangsIn && L.navIn && L.btnsIn && !L.hscroll && !L.overlap && L.icoMin >= 28, JSON.stringify(L));
    ok(`Aucune erreur JavaScript (${name})`, !q.errs.length, q.errs.slice(0, 3).join(' | '));
    await q.context().close();
  }

  console.log(`\n${pass}/${pass + fail} réussis`);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
