/* Audit des menus : ouvre chaque écran, touche chaque bouton un par un et vérifie :
   - aucune erreur JavaScript ;
   - le bouton produit un effet (nouvel écran, fenêtre, message ou contenu modifié) ;
   - toute fenêtre ouverte peut être refermée ;
   - tout écran atteint possède un moyen de revenir (bouton retour, fermeture ou barre de navigation).
   Usage : node tests/menus.js   (serveur local sur :8765) */
const { chromium, devices } = require('playwright');
const SCREENS = ['home', 'gouffreScreen', 'eventScreen', 'dailyBossScreen', 'eventBossScreen', 'petsScreen', 'hatchScreen', 'bagGrid', 'shopScreen',
  'dailyQuests3', 'trainingScreen', 'settings3', 'settingsScreen', 'bpScreen', 'daily30Screen', 'missionsScreen', 'tracksScreen', 'leaderScreen',
  'dex3', 'loreScreen',
  ['creatureScreen', 'popaul'], ['profile3', 'popaul'], ['gearScreen', 'popaul'], ['creatureDetail', 'popaul']];
// boutons qui lancent un combat ou une action irréversible : testés ailleurs, ici on vérifie seulement leur présence
const SKIP = /^(tGo|tAuto|sReset|sImport|bpBuy|tsPlay)$/;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' | ' + ((e.stack || '').split('\n')[1] || '')));
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 });
  // partie riche et stable : on la sauvegarde et on la recharge avant chaque test
  await p.evaluate(() => {
    G.dialog = async () => {}; G.S.tuto = Object.assign(G.S.tuto || {}, { battle: 1, ult: 1 });
    ['zboub', 'popaul', 'kiki', 'zizi', 'lavazob', 'vergette'].forEach(s => { if (!G.S.coll[s]) G.addCreature(s, { lvl: 22 }); });
    G.S.team = ['zboub', 'popaul', 'kiki', 'zizi'];
    ['casque', 'cravate', 'hache', 'bouclierbois', 'bottes', 'tongs', 'couronne', 'baguette'].forEach(id => G.giveItem(id));
    Object.assign(G.S.res, { jus: 50000, ore: 20000, cristal: 30, eclat: 50, gland: 2 }); G.S.gems = 5000; G.S.poils = 500; G.S.eggs.mystere = 3;
    G.dailyShownThisSession = true; G.save(true);
    window.__SNAP = localStorage.getItem('chibrequest_save_v1');
  });
  const report = [];
  const fresh = async (scr) => p.evaluate(async (scr) => {
    localStorage.setItem('chibrequest_save_v1', window.__SNAP); G.load(); G.dialog = async () => {}; G.dailyShownThisSession = true;
    document.querySelectorAll('.modal-wrap').forEach(m => m.remove()); document.getElementById('toasts').innerHTML = '';
    const [fn, arg] = Array.isArray(scr) ? scr : [scr];
    G[fn](arg); await G.sleep(350); document.querySelectorAll('.modal-wrap').forEach(m => m.remove());
  }, scr);
  const state = () => p.evaluate(() => { const s = [...document.querySelectorAll('#screen > .screen')].pop(); return { cls: s ? s.className.replace(/ ?enter-\w+/g, '') : '', html: s ? s.innerHTML.length + ':' + s.innerText.slice(0, 400) : '', modal: document.querySelectorAll('.modal-wrap').length, toast: document.getElementById('toasts').children.length, battle: !!document.querySelector('.unit') }; });
  const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
  for (const scr of SCREENS) {
    const name = Array.isArray(scr) ? scr.join(':') : scr;
    if (ONLY && !ONLY.includes(name)) continue;
    await fresh(scr);
    const exists = await p.evaluate(() => !!document.querySelector('#screen > .screen'));
    // éléments touchables visibles
    const targets = await p.evaluate(() => {
      const s = [...document.querySelectorAll('#screen > .screen')].pop(); if (!s) return [];
      const els = [...s.querySelectorAll('button, [data-close], .pcard, .icard, .dx, .tmc, .gslot, .chip, .hs, .gd-slot, .d30, .bpc, .quest, .tile, .lbs, [data-tab], [data-t]')]
        .filter((e, i, a) => a.indexOf(e) === i && e.offsetParent !== null && !e.disabled);
      return els.map((e, i) => { e.setAttribute('data-audit', i); return { i, id: e.id || '', txt: (e.innerText || e.className || '').replace(/\s+/g, ' ').trim().slice(0, 40) }; });
    });
    const back = await p.evaluate(() => { const s = [...document.querySelectorAll('#screen > .screen')].pop(); return !!(s && s.querySelector('[data-close], .tm-back, #tBack, .btn-icon, .v3close, .nav3, .v3nav, nav, .bnav, .navbar, .nav')); });
    const cut = await p.evaluate(() => { const s = [...document.querySelectorAll('#screen > .screen')].pop(); if (!s) return 0; const H = innerHeight; let n = 0;
      s.querySelectorAll('button, .pcard, .icard, .d30, .tnode, .bpc').forEach(e => { const r = e.getBoundingClientRect(); if (r.height === 0 || r.top < H) return; let a = e.parentElement, ok = false; while (a && a !== document.body) { const o = getComputedStyle(a).overflowY; if ((o === 'auto' || o === 'scroll') && a.scrollHeight > a.clientHeight) { ok = true; break; } a = a.parentElement; } if (!ok) n++; }); return n; });
    const r = { screen: name, cut, buttons: targets.length, dead: [], stuck: [], skipped: 0, noBack: !back && name !== 'home', exists };
    for (const t of targets.slice(0, 40)) {
      if (SKIP.test(t.id)) { r.skipped++; continue; }
      await fresh(scr);
      await p.evaluate((i) => { const s = [...document.querySelectorAll('#screen > .screen')].pop(); const els = [...s.querySelectorAll('button, [data-close], .pcard, .icard, .dx, .tmc, .gslot, .chip, .hs, .gd-slot, .d30, .bpc, .quest, .tile, .lbs, [data-tab], [data-t]')].filter((e, k, a) => a.indexOf(e) === k && e.offsetParent !== null && !e.disabled); els.forEach((e, k) => e.setAttribute('data-audit', k)); }, t.i);
      const before = await state();
      const el = await p.$(`[data-audit="${t.i}"]`); if (!el) continue;
      const e0 = errs.length;
      // vrai toucher : défilement jusqu'au bouton, puis clic refusé s'il est recouvert par un autre élément
      await el.evaluate(e => e.scrollIntoView({ block: 'center' })).catch(() => {}); await p.waitForTimeout(80);
      let covered = false, why = ''; await el.click({ timeout: 3500 }).catch((e) => { covered = true; why = (String(e.message).match(/intercepts pointer events|not stable|outside of the viewport|not visible/) || ['?'])[0] + ((String(e.message).match(/<[^>]{0,80}> intercepts/) || [''])[0]); });
      if (covered && why === 'not stable') { covered = false; await el.click({ force: true }).catch(() => {}); }
      if (covered) { r.stuck.push(`${t.id || t.txt} : impossible à toucher (${why})`); continue; }
      await p.waitForTimeout(450);
      const after = await state();
      if (errs.length > e0) r.stuck.push(`${t.id || t.txt} : erreur ${errs[errs.length - 1].slice(0, 80)}`);
      const changed = after.cls !== before.cls || after.html !== before.html || after.modal > before.modal || after.toast > before.toast || after.battle;
      if (!changed) r.dead.push(t.id || t.txt);
      if (after.modal > 0) {
        // la fenêtre doit pouvoir se fermer
        const closed = await p.evaluate(async () => {
          for (let k = 0; k < 4 && document.querySelector('.modal-wrap'); k++) {
            const w = [...document.querySelectorAll('.modal-wrap')].pop();
            const btn = w.querySelector('.modal-f .btn:last-child, .odds-close, [data-close], .dt-close, button');
            (btn || w).click(); await G.sleep(300);
          }
          return !document.querySelector('.modal-wrap .modal, .modal-wrap .tchart, .modal-wrap .odds');
        });
        if (!closed) r.stuck.push(`${t.id || t.txt} : fenêtre impossible à fermer`);
      }
      if (after.battle) await p.evaluate(() => { if (G.BATTLE) { G.BATTLE.over = true; } });
    }
    report.push(r);
    console.log(`${r.dead.length || r.stuck.length || r.noBack || r.cut || !r.exists ? 'À VOIR' : 'OK    '} ${name.padEnd(24)} ${String(r.buttons).padStart(3)} boutons${r.skipped ? ' (' + r.skipped + ' de combat non lancés)' : ''}${r.noBack ? ' · PAS DE RETOUR' : ''}${r.cut ? ' · ' + r.cut + ' éléments coupés (pas de défilement)' : ''}${r.dead.length ? ' · sans effet : ' + r.dead.join(' | ') : ''}${r.stuck.length ? ' · ' + r.stuck.join(' | ') : ''}`);
  }
  console.log('\nErreurs JS :', errs.length ? [...new Set(errs)].slice(0, 10) : 'aucune');
  await b.close();
  process.exit(report.some(r => r.dead.length || r.stuck.length || r.noBack || r.cut || !r.exists) || errs.length ? 1 : 0);
})();
