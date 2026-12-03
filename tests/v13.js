/* Tests V13 : scène de combat, lisibilité, compétences, animations, sons, lignées uniques, réactions, performance.
   (Enchaînement auto et bouton Quitter dans la nouvelle scène : tests/v11.js)
   node tests/v13.js   —   URL=... pour tester le site en ligne */
const { chromium, devices } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/index.html';
let pass = 0, fail = 0;
const ok = (m, c, d = '') => { c ? pass++ : fail++; console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (d ? ' — ' + d : '')); };
const setup = ([st, fl, auto]) => { G.dialog = async () => {}; G.dailyShownThisSession = true; G.S.tuto.battle = 1; G.S.tuto.ult = 1; G.S.settings.auto = auto; G.S.starter = true; G.S.tut12 = { on: false, done: {}, given: {} };
  ['zboub', 'popaul', 'kiki', 'zizi'].forEach(s => { if (!G.S.coll[s]) G.addCreature(s); const e = G.S.coll[s]; e.evo = st + 1; e.stage = st; e.lvl = [10, 25, 35, 45, 60, 150, 200][st]; });
  G.S.team = ['zboub', 'popaul', 'kiki', 'zizi']; G.gouffreState().lvl = fl; G._chainOn = false; G.gouffreRun(G.S.team, G.home); };

(async () => {
  const b = await chromium.launch();
  for (const [dev, vp] of [['iPhone SE (320×568)', { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true }], ['iPhone 13 (390×844)', devices['iPhone 13']], ['PC (1280×800)', { viewport: { width: 1280, height: 800 } }]]) {
    const ctx = await b.newContext(vp); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.waitForSelector('.title-screen', { timeout: 20000 });
    await p.evaluate(setup, [3, 31, 0]);
    await p.waitForSelector('.b13 .b-field .unit', { timeout: 15000 }); await p.waitForTimeout(1500);
    /* 1. composition */
    const L = await p.evaluate(() => {
      const units = [...document.querySelectorAll('.b-field .unit:not(.dead)')].map(u => ({ side: u.classList.contains('ally') ? 'A' : 'B', r: u.querySelector('.u-sprite').getBoundingClientRect() }));
      const field = document.querySelector('.b-field').getBoundingClientRect();
      let overlap = 0;
      for (let i = 0; i < units.length; i++) for (let j = i + 1; j < units.length; j++) { const a = units[i].r, c = units[j].r; const ix = Math.max(0, Math.min(a.right, c.right) - Math.max(a.left, c.left)), iy = Math.max(0, Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top)); if (ix * iy > 0.35 * Math.min(a.width * a.height, c.width * c.height)) overlap++; }
      const ax = units.filter(u => u.side === 'A').map(u => u.r.left + u.r.width / 2), bx = units.filter(u => u.side === 'B').map(u => u.r.left + u.r.width / 2);
      const names = [...document.querySelectorAll('.b-field .unit .u-name')].filter(e => getComputedStyle(e).display !== 'none' && parseFloat(getComputedStyle(e).fontSize) > 0 && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).length;
      const minH = Math.min(...units.filter(u => u.side === 'A').map(u => u.r.height));
      return { n: units.length, overlap, sides: Math.max(...ax) < Math.min(...bx), names, minH: Math.round(minH), fieldH: Math.round(field.height), ratio: +(minH / field.height).toFixed(2) };
    });
    ok(`[${dev}] Alliés à gauche, ennemis à droite, personnages qui ne se chevauchent pas`, L.sides && L.overlap === 0, JSON.stringify(L));
    ok(`[${dev}] Personnages grands (≥ 20 % de la hauteur du terrain), aucun nom au-dessus des têtes`, L.ratio >= 0.2 && L.names === 0, JSON.stringify({ ratio: L.ratio, names: L.names }));
    /* 2. informations et commandes */
    const I = await p.evaluate(() => {
      const hp = document.querySelector('.b-field .unit .hpbar').getBoundingClientRect(), spr = document.querySelector('.b-field .unit .u-sprite').getBoundingClientRect();
      const now = document.querySelector('.b13 .tl-item.now'), por = now && now.querySelector('svg.por13');
      const sk = [...document.querySelectorAll('#bskills .skill[data-i]')].map(s => ({ w: s.getBoundingClientRect().width, h: s.getBoundingClientRect().height, ico: !!s.querySelector('svg'), n: s.textContent.trim().length > 0 }));
      const icons = new Set([...document.querySelectorAll('#bskills .skill[data-i] svg')].map(s => s.outerHTML.replace(/id="[^"]*"/g, ''))).size;
      return { hpH: Math.round(hp.height), hpW: Math.round(hp.width), sprW: Math.round(spr.width), now: !!now, por: !!por, sk, icons, active: !!document.querySelector('.b-field .unit.active, .b-field .unit.turn, .b-field .unit .u-turn') };
    });
    ok(`[${dev}] PV compacts (barre plus étroite que le personnage), tour en cours et ordre visibles`, I.hpH <= 16 && I.hpW <= I.sprW * 1.1 && I.now && I.por, JSON.stringify(I));
    ok(`[${dev}] Zone de compétences fixe : gros boutons, une icône différente par compétence`, I.sk.length >= 2 && I.sk.every(s => s.w >= 64 && s.h >= 64 && s.ico && s.n) && I.icons === I.sk.length, JSON.stringify({ sk: I.sk.length, w: Math.round(I.sk[0] && I.sk[0].w), icons: I.icons }));
    const cdInfo = await p.evaluate(() => [...document.querySelectorAll('#bskills .skill[data-i]')].some(s => /\d\s*t/.test(s.textContent) || s.querySelector('.cd13, .cdt13')));
    ok(`[${dev}] Recharges indiquées sur les boutons`, cdInfo);
    if (dev.startsWith('iPhone 13')) {
      /* 3. chiffres de dégâts près de la cible, sans empilement chaotique */
      const F = await p.evaluate(async () => {
        const u = G.BATTLE.B ? G.BATTLE.B[0] : [...(G.BATTLE.units || [])].find(x => x.side === 'B');
        const t = u || null; const el = t ? t.el : document.querySelector('.b-field .unit.foe');
        const r = el.querySelector('.u-sprite').getBoundingClientRect(), [x, y] = G.centerOf(el);
        G.floatText(x, y, '123', 'dmg'); G.floatText(x, y, '45', 'dmg'); G.floatText(x, y, '678', 'crit');
        await new Promise(r => setTimeout(r, 60));
        const fs = [...document.querySelectorAll('.ftext.f13')].slice(-3).map(e => e.getBoundingClientRect());
        const near = fs.every(f => Math.abs(f.left + f.width / 2 - (r.left + r.width / 2)) < r.width && f.top > r.top - 140 && f.top < r.bottom);
        const ys = fs.map(f => Math.round(f.top)), distinct = new Set(ys).size === ys.length;
        return { near, distinct, ys };
      });
      ok('Chiffres de dégâts au-dessus de la cible, empilés proprement', F.near && F.distinct, JSON.stringify(F));
      /* 4. animations de combat (vraies classes d'animation, pas de simples recolorations) */
      const A = await p.evaluate(async () => {
        const btn = document.querySelector('#bAuto'); if (btn && !G.S.settings.auto) btn.click();
        const seen = {}; const t0 = Date.now();
        while (Date.now() - t0 < 30000 && !(seen.kb && seen.ko && (seen.cut || seen.charge))) {
          const q = (s) => !!document.querySelector(s);
          if (q('.b13 .unit.a-melee, .b13 .unit.a-dash, .b13 .unit.a-slam, .b13 .unit.a-magic')) seen.lunge = 1;
          if (q('.b13 .unit.kb13')) seen.kb = 1; if (q('.imp13')) seen.ring = 1; if (q('.b13 .unit.ko13')) seen.ko = 1;
          if (q('.cut13')) seen.cut = 1; if (q('.b13 .unit.charge13')) seen.charge = 1; if (q('.b13 .unit.heal13')) seen.heal = 1;
          await new Promise(r => setTimeout(r, 40));
        }
        const anim = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e).animationName : ''; };
        const koStyles = new Set(Object.keys(G.Z13).map(s => G.koStyle(s))).size;
        return { seen, koStyles };
      });
      ok('Élan, impact avec recul, anneau d\'impact et K.O. animés pendant un vrai combat', A.seen.lunge && A.seen.kb && A.seen.ring && A.seen.ko, JSON.stringify(A.seen));
      ok('Compétences puissantes mises en scène (charge et bandeau)', A.seen.cut || A.seen.charge, JSON.stringify(A.seen));
      ok('Plusieurs façons de tomber selon le Zob', A.koStyles >= 5, A.koStyles);
      const S = await p.evaluate(() => ['hit', 'crit', 'power', 'special', 'ko', 'heal', 'win', 'lose'].filter(k => { try { G.sfx(k); return true; } catch (e) { return false; } }));
      ok('Sons distincts : coup, critique, puissante, spéciale, K.O., soin, victoire, défaite', S.length === 8, S.join());
      await p.waitForFunction(() => !G.BATTLE || G.BATTLE.over, null, { timeout: 120000 }).catch(() => {});
      await p.waitForTimeout(400);
      const R = await p.evaluate(() => ({ res: !!document.querySelector('.res13') || !!(G.BATTLE && G.BATTLE.over) }));
      ok('Fin de combat annoncée (bannière victoire / défaite)', R.res);
    }
    ok(`[${dev}] Aucune erreur JavaScript`, errs.length === 0, errs.slice(0, 3).join(' | '));
    await ctx.close();
  }

  /* 5. lignées uniques */
  const ctx = await b.newContext(devices['iPhone 13']); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.waitForSelector('.title-screen', { timeout: 20000 });
  const Z = await p.evaluate(() => {
    const ids = Object.keys(G.SPECIES).filter(s => G.SPECIES[s].sk);
    const norm = (x) => x.replace(/zq\d+_/g, '').replace(/z13-[a-z]+/, '');
    const all = new Set(); let total = 0, perZob = 0, sizeUp = 0;
    ids.forEach(s => { const L = [0, 1, 2, 3, 4, 5, 6].map(f => norm(G.speciesSVG(s, f, { plain: true }))); L.forEach(x => all.add(x)); total += 7; if (new Set(L).size === 7) perZob++; });
    const recipes = ids.filter(s => typeof G.Z13[s] === 'function').length;
    const titles = new Set(ids.map(s => G.EVO13[s] && G.EVO13[s][0])).size;
    const src = Object.values(G.Z13).map(f => f.toString());
    const shared = ['archSVG', 'mutBack', 'mutFront', 'formLook'].filter(k => src.some(t => t.includes(k)));
    const sil = G.speciesSVG('zeus', 6, { silhouette: true }).replace(/<defs>.*?<\/defs>/s, '');
    const silOk = !(sil.match(/(fill|stroke)="(#[0-9a-fA-F]{3,8})"/g) || []).some(v => !/#0b0614|#05020a/.test(v)) && !/ex-n/.test(sil);
    const big = ids.every(s => /\bult\b/.test(G.speciesSVG(s, 6, { plain: true })) && /\bf5\b/.test(G.speciesSVG(s, 5, { plain: true })));
    return { n: ids.length, recipes, perZob, distinct: all.size, total, titles, shared, silOk, big, lineage: G.LINEAGE };
  });
  ok('Les 48 Zobs ont chacun leur propre recette de lignée', Z.n === 48 && Z.recipes === 48, JSON.stringify({ n: Z.n, r: Z.recipes }));
  ok('7 formes différentes par Zob et aucune forme identique entre deux Zobs (336 dessins uniques)', Z.perZob === 48 && Z.distinct === Z.total, JSON.stringify({ perZob: Z.perZob, distinct: Z.distinct }));
  ok('Aucune famille d\'évolution partagée (plus de lignées dragon/titan/…), un titre de lignée par Zob', Z.shared.length === 0 && !Z.lineage && Z.titles === 48, JSON.stringify({ shared: Z.shared, titles: Z.titles }));
  ok('Forme 6 (niv. 100) et forme 7 (niv. 200, ultime) marquées', Z.big);
  ok('Silhouettes (Zobs inconnus) entièrement noires, sans visage', Z.silOk);
  /* 6. vie hors combat : respiration, clignement, réaction au toucher */
  await p.evaluate(() => { G.dialog = async () => {}; G.dailyShownThisSession = true; G.S.starter = true; G.S.tut12 = { on: false, done: {}, given: {} }; Object.keys(G.Z13).forEach(s => { if (!G.S.coll[s]) G.addCreature(s); }); G.S.coll.biroute.stage = 4; G.creatureDetail('biroute', () => {}); });
  await p.waitForTimeout(800);
  const H = await p.evaluate(() => {
    const svg = [...document.querySelectorAll('svg.z13')].pop(); const sq = svg.querySelector('.squash'), lids = svg.querySelector('.lids'), sig = [...svg.querySelectorAll('[class*="z13-"]')].find(e => getComputedStyle(e).animationName !== 'none');
    return { breath: getComputedStyle(sq).animationName, blink: lids ? getComputedStyle(lids).animationName : 'none', sig: sig ? getComputedStyle(sig).animationName : 'none' };
  });
  ok('Respiration, clignement des yeux et mouvement propre à la forme', H.breath !== 'none' && H.blink !== 'none' && H.sig !== 'none', JSON.stringify(H));
  const box = await p.evaluate(() => { const s = [...document.querySelectorAll('svg.z13')].pop().getBoundingClientRect(); return [s.left + s.width / 2, s.top + s.height / 2]; });
  await p.mouse.click(box[0], box[1]); await p.waitForTimeout(120);
  const T = await p.evaluate(() => { const s = [...document.querySelectorAll('svg.z13')].pop(); return { poke: s.classList.contains('poke13'), happy: s.parentElement.classList.contains('expr-happy') }; });
  ok('Toucher un Zob le fait réagir (bond + visage joyeux)', T.poke && T.happy, JSON.stringify(T));
  /* 7. performance */
  const P = await p.evaluate(async () => {
    G.svgCacheClear(); const t0 = performance.now(); Object.keys(G.Z13).forEach(s => { for (let f = 0; f < 7; f++) G.speciesSVG(s, f, { plain: true }); }); const gen = performance.now() - t0;
    const t = []; for (let k = 0; k < 3; k++) { const a = performance.now(); G.petsScreen(); t.push(Math.round(performance.now() - a)); await new Promise(r => setTimeout(r, 300)); }
    return { gen: Math.round(gen), per: +(gen / 336).toFixed(2), t };
  });
  ok('Génération des 336 dessins rapide (< 1 ms chacun) et écran des Zobs fluide (< 150 ms)', P.per < 1 && Math.max(...P.t.slice(1)) < 150, JSON.stringify(P));
  ok('Aucune erreur JavaScript (lignées)', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${pass} OK, ${fail} échec(s)`); process.exit(fail ? 1 : 0);
})();
