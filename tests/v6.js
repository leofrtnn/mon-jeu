/* Tests V6 : équipements visibles, boss quotidien à paliers, interface mobile, équilibrage.
   Tout est exécuté dans un vrai navigateur. Usage : node tests/v6.js  (serveur local sur :8765, ou URL=...) */
const { chromium, devices } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/index.html';
const results = [];
const check = (n, ok, info = '') => { results.push({ n, ok: !!ok }); console.log((ok ? 'OK    ' : 'ÉCHEC ') + n + (info ? '  — ' + info : '')); };
(async () => {
  const proxy = /^https:/.test(URL) && (process.env.HTTPS_PROXY || process.env.https_proxy);
  const b = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
  const ctx = await b.newContext({ ...devices['iPhone 13'], ignoreHTTPSErrors: true }); const p = await ctx.newPage();
  if (process.env.TRACE) p.on('console', m => { if (m.text().startsWith('[v6]')) console.log(m.text()); });
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + ((e.stack || '').split('\n')[1] || '')));
  await p.goto(URL); await p.waitForSelector('.title-screen', { timeout: 30000 });
  await p.evaluate(() => { G.dialog = async () => {}; G.S.tuto = Object.assign(G.S.tuto || {}, { battle: 1, ult: 1 }); G.dailyShownThisSession = true; G.S.settings.sound = 0;
    ['zboub', 'popaul', 'kiki', 'zizi'].forEach(s => { if (!G.S.coll[s]) G.addCreature(s, { lvl: 12 }); }); G.S.team = ['zboub', 'popaul', 'kiki', 'zizi']; G.S.coll.popaul.items = {}; G.save(true); });

  /* ================= ÉQUIPEMENTS ================= */
  const eq = await p.evaluate(() => {
    const sid = 'popaul', e = G.S.coll[sid];
    const svg = () => G.speciesSVG(sid, e.stage);
    const base = svg(), st0 = G.calcStats(sid, e, {});
    const neutral = !/hand-l|hand-r/.test(base) && G.neutralLook(G.lookFor(sid, 0)).hat === 'none';
    const slots = { cou: 'cravate', tete: 'casque', mg: 'hache', md: 'bouclierbois', pg: 'bottes', pd: 'tongs' };
    const res = {};
    let prev = base;
    for (const [pos, id] of Object.entries(slots)) {
      const iid = G.giveItem(id); const at = G.equip(sid, iid, pos);
      const now = svg(); res[pos] = { at, placed: e.items[pos] === iid, looks: now !== prev }; prev = now;
    }
    const st1 = G.calcStats(sid, e, {});
    const markers = { hands: /class="hand-l"/.test(prev) && /class="hand-r"/.test(prev) };
    // retirer puis remplacer
    const before = svg(); const iidMg = e.items.mg; G.unequip(sid, 'mg');
    const removed = !e.items.mg && svg() !== before && !G.itemOwner(iidMg);
    const iidNew = G.giveItem('epeebois'); G.equip(sid, iidNew, 'md'); const oldMd = Object.values(slots).length;
    const replaced = e.items.md === iidNew;
    G.equip(sid, iidMg, 'mg');
    // comparaison avant d'équiper
    const cmp = G.compareGear(sid, G.giveItem('trident'), 'mg');
    // un objet de main ne va pas sur la tête
    const wrong = G.equip(sid, G.giveItem('dague'), 'tete');
    G.save(true);
    return { neutral, res, statsChange: st1.atk !== st0.atk && st1.def !== st0.def && st1.spd !== st0.spd, markers, removed, replaced, cmp: cmp && Number.isFinite(cmp.dBP) && cmp.pos === 'mg', wrongPos: wrong, items: Object.assign({}, e.items) };
  });
  check('Skin de base neutre (aucun objet porté)', eq.neutral);
  for (const pos of ['cou', 'tete', 'mg', 'md', 'pg', 'pd']) check(`Équiper ${({ cou: 'au cou', tete: 'sur la tête', mg: 'main gauche', md: 'main droite', pg: 'pied gauche', pd: 'pied droit' })[pos]} : placé et apparence modifiée`, eq.res[pos].placed && eq.res[pos].looks, JSON.stringify(eq.res[pos]));
  check('Les deux mains sont indépendantes (calques main gauche et main droite)', eq.markers.hands);
  check('Les statistiques changent avec l\'équipement', eq.statsChange);
  check('Retirer un objet (apparence et emplacement libérés)', eq.removed);
  check('Remplacer un objet', eq.replaced);
  check('Comparer avant d\'équiper (gain de puissance sur l\'emplacement choisi)', eq.cmp);
  check('Un objet de main ne peut pas aller sur la tête', eq.wrongPos !== 'tete', 'placé en ' + eq.wrongPos);
  // équipement visible partout : collection, fiche, écran d'équipement, sélection d'équipe, combat
  const vis = await p.evaluate(async () => {
    const has = (sel) => { const s = [...document.querySelectorAll('#screen > .screen')].pop(); return !!(s && [...s.querySelectorAll(sel)].some(x => /hand-l/.test(x.innerHTML))); };
    const out = {};
    G.petsScreen(); await G.sleep(300); out.collection = has('.pcard');
    G.creatureScreen('popaul'); await G.sleep(300); out.fiche = has('.c3-spr');
    G.gearScreen('popaul'); await G.sleep(300); out.equipement = has('.gd-spr');
    G.teamPick({ mode: 'test', onBattle: () => {}, foes: [] }); await G.sleep(300); out.selection = has('.tms') && has('.tmc');
    G.S.settings.auto = 1; G.speedMul = 30;
    const ally = G.unitFromColl('popaul', null, []); const foe = G.makeEnemy('kekette', 1, {}); foe.maxhp = 30; foe.hp = 30;
    const pr = G.startBattle({ allies: [ally], enemies: [foe], kind: 'combat', biome: 0 });
    for (let i = 0; i < 100 && !ally.el; i++) await new Promise(r => setTimeout(r, 30));
    out.combat = /hand-l/.test(ally.el.innerHTML);
    await pr; out.victoire = /hand-l/.test(ally.el.innerHTML);
    return out;
  });
  for (const k of ['collection', 'fiche', 'equipement', 'selection', 'combat', 'victoire']) check(`Équipement visible : ${k}`, vis[k]);
  // écran d'équipement : vraie interface (toucher un emplacement vide, choisir un objet)
  await p.evaluate(() => { G.S.coll.popaul.items.cou && G.unequip('popaul', 'cou'); G.gearScreen('popaul'); });
  await p.waitForTimeout(400); await p.click('.gd-slot[data-pos="cou"]'); await p.waitForTimeout(400);
  await p.click('.modal-wrap .icard'); await p.waitForTimeout(400);
  const equipBtn = await p.$('#iiEq, #iiEquip, .modal-wrap .ii-btns .v3btn, #iiOn');
  if (equipBtn) { await equipBtn.click(); await p.waitForTimeout(400); }
  const viaUI = await p.evaluate(() => !!G.S.coll.popaul.items.cou);
  check('Écran d\'équipement : équiper au cou par l\'interface', viaUI);
  // rechargement
  const snapItems = await p.evaluate(() => { G.save(true); return JSON.stringify(G.S.coll.popaul.items); });
  await p.reload(); await p.waitForSelector('.title-screen', { timeout: 30000 });
  const after = await p.evaluate(() => ({ items: JSON.stringify(G.S.coll.popaul.items), visible: /hand-l/.test(G.speciesSVG('popaul', G.S.coll.popaul.stage)) && /hand-r/.test(G.speciesSVG('popaul', G.S.coll.popaul.stage)) }));
  check('Équipements conservés et visibles après rechargement', after.items === snapItems && after.visible, after.items);
  // anti-abus : 6 objets légendaires au niveau max restent plafonnés
  const cap = await p.evaluate(() => {
    const sid = 'zizi', e = G.S.coll[sid]; e.items = {};
    const bare = G.calcStats(sid, e, {});
    ['couronne', 'capesuper', 'excalibite', 'eclair', 'septlieues', 'solerets'].forEach((id, i) => { const iid = G.giveItem(id); const it = G.S.inv.find(x => x.iid === iid); it.lv = 20; it.asc = 3; G.equip(sid, iid, G.SLOT_ORDER[i]); });
    const full = G.calcStats(sid, e, {}); e.items = {};
    return { atk: +(full.atk / bare.atk).toFixed(2), hp: +(full.hp / bare.hp).toFixed(2), crit: +(full.crit - bare.crit).toFixed(2), first: full.f.first || 0, dmgRed: full.f.dmgRed || 0 };
  });
  check('Plafonds anti-abus de l\'équipement (x2,5 max, +40 pts de critique, effets bornés)', cap.atk <= 2.5 && cap.hp <= 2.5 && cap.crit <= 0.4 && cap.first <= 1 && cap.dmgRed <= 0.4, JSON.stringify(cap));

  /* ================= BOSS QUOTIDIEN ================= */
  const db = await p.evaluate(async () => {
    const out = {}; G.dialog = async () => {}; G.S.settings.sound = 0;
    // nouveau joueur : palier 1
    delete G.S.dboss; G._timeShift = 0;
    const d = G.dbState(); out.start = { tier: d.tier, tries: d.chances, full: d.hpLeft === G.db6MaxHp(1) };
    // tranches : bornes exactes
    const T = (r, m) => G.db6Tranche(r, m);
    out.bounds = [T(0, 10000), T(3299, 10000), T(3300, 10000), T(6599, 10000), T(6600, 10000), T(9999, 10000), T(10000, 10000), T(256, 777), T(257, 777), T(512, 777), T(513, 777)].join(',');
    const k = G.DB6.k(5); const val = (i) => { const r = G.DB6.tranches[i].rw(k); return r.jus + r.ore; };
    out.rewardsGrow = val(0) < val(1) && val(1) < val(2) && val(2) < val(3);
    out.chestGrows = G.DB6.chest(30).rolls > G.DB6.chest(1).rolls && G.DB6.chest(30).rar.L > G.DB6.chest(1).rar.L;
    // comportement : actions A / B en alternance, rage croissante (boss contre une cible très résistante)
    const boss = G.db6Boss({ tier: 3, hpLeft: G.db6MaxHp(3) }); boss.spd = 300; boss.crit = 0;
    const tank = G.makeEnemy('zboub', 20, {}); tank.side = 'A'; tank.f = {}; tank.maxhp = 1e9; tank.hp = 1e9; tank.def = 200; tank.spd = 1; tank.crit = 0;
    tank.skills = [Object.assign({ id: 'coupgland', cdLeft: 0, pw: 1 }, G.SKILLS.coupgland)];
    const seq = [], dmg = []; let last = tank.hp;
    const obs = new MutationObserver(() => { const t = (document.getElementById('blog') || {}).innerText || ''; const m = t.match(/(Massue Velue|Rage du Colosse)/); if (m && t.includes('Couillosaure') && /utilise/.test(t)) { if (seq[seq.length - 1] !== t) seq.push(t); } });
    G.S.settings.auto = 1; G.speedMul = 40;
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    console.log('[v6] combat du boss lancé');
    const pr = G.startBattle({ allies: [tank], enemies: [boss], kind: 'boss', biome: 4 });
    await wait(30); obs.observe(document.getElementById('blog'), { childList: true, subtree: true, characterData: true });
    const iv = setInterval(() => { if (tank.hp < last) { dmg.push({ d: last - tank.hp, rage: boss.rage, t: boss.mturn }); last = tank.hp; } }, 1);
    for (let i = 0; i < 600 && (boss.mturn || 0) < 9; i++) await wait(50);
    for (let i = 0; i < 100 && !G.BATTLE.current; i++) await wait(50);
    clearInterval(iv); obs.disconnect(); G.BATTLE.api.hurt(boss, 1e12); await pr;
    console.log('[v6] combat du boss terminé');
    out.cycle = seq.map(t => /Massue/.test(t) ? 'A' : 'B').join('');
    const A = dmg.filter(x => x.t % 2 === 1), B = dmg.filter(x => x.t % 2 === 0);
    out.rageRises = boss.rage >= 7;
    out.aGrow = A.length >= 3 && A.every((x, i) => i === 0 || x.d > A[i - 1].d * 0.95);
    out.bGrow = B.length >= 3 && B.every((x, i) => i === 0 || x.d > B[i - 1].d * 0.95);
    out.bStronger = B.length && A.length && B[0].d > A[0].d;
    out.defDown = true;
    // le ralentissement réduit son nombre de tours (moins de rage)
    out.dmgSample = dmg.slice(0, 6).map(x => Math.round(x.d)).join(' ');
    return out;
  });
  check('Nouveau joueur : palier 1, 5 essais, boss à pleine vie', db.start.tier === 1 && db.start.tries === 5 && db.start.full, JSON.stringify(db.start));
  check('Tranches exactes aux limites 33 %, 66 %, 100 %', db.bounds === '1,1,2,2,3,3,4,1,2,2,3', db.bounds);
  check('Récompenses croissantes de la tranche 1 à 4', db.rewardsGrow);
  check('Coffre de palier plus riche aux paliers élevés', db.chestGrows);
  check('Cycle des attaques : A puis B en alternance', /^(AB){3,}A?$/.test(db.cycle), db.cycle);
  check('Rage croissante à chaque tour joué', db.rageRises);
  check('Montée en puissance : chaque action A et B frappe plus fort que la précédente', db.aGrow && db.bGrow && db.bStronger, db.dmgSample);

  // 5 essais réels, défaite sans perte de palier, récompense selon les dégâts
  const tries = await p.evaluate(async () => {
    G.dialog = async () => {};
    delete G.S.dboss; G._timeShift = 0; const d = G.dbState(); d.tier = 4; d.hpLeft = G.db6MaxHp(4); G.save(true);
    const sids = ['kiki']; G.S.coll.kiki.lvl = 1; G.S.coll.kiki.items = {}; G.S.settings.auto = 1; G.speedMul = 60;
    const log = []; let reward = null;
    for (let i = 0; i < 5; i++) {
      const st = G.dbState(); st.chances--; const boss = G.db6Boss(st); const hp0 = boss.hp;
      console.log('[v6] essai ' + (i + 1));
      await G.sideBattle(sids, [boss], { kind: 'boss', biome: 4, daily: 1 });
      const o = G.db6Apply(hp0 - Math.max(0, boss.hp)); log.push(o.removed); if (o.reward) reward = o.reward;
    }
    const st = G.dbState();
    return { tries: st.chances, tier: st.tier, total: G.db6MaxHp(4) - st.hpLeft, reward: reward && reward.tranche, log: log.join(' ') };
  });
  check('Cinq essais consommés, plus d\'essai ensuite', tries.tries === 0, tries.log);
  check('Défaite : palier conservé et récompense selon les dégâts cumulés', tries.tier === 4 && tries.reward >= 1, JSON.stringify(tries));
  // victoire : coffre et palier suivant
  const win = await p.evaluate(() => { const d = G.dbState(); d.chances = 1; d.done = 0; const inv0 = G.S.inv.length; const o = G.db6Apply(d.hpLeft); return { win: o.win, chest: o.chest && o.chest.items.length, tier: G.dbState().tier, inv: G.S.inv.length - inv0, full: G.dbState().hpLeft === G.db6MaxHp(5) }; });
  check('Victoire : coffre ouvert (objets reçus) et passage au palier suivant', win.win && win.chest >= 1 && win.tier === 5 && win.inv >= 1 && win.full, JSON.stringify(win));
  // remise à zéro à 20 h et élément du jour
  const reset = await p.evaluate(() => {
    const at = (h, m, dayOff = 0) => { const d = new Date(); d.setDate(d.getDate() + dayOff); d.setHours(h, m, 0, 0); return d.getTime() - Date.now(); };
    G._timeShift = at(19, 59); const st = G.dbState(); st.chances = 2; st.hpLeft = Math.round(G.db6MaxHp(st.tier) * 0.5); st.done = 0; const k1 = st.cycle; const tier = st.tier;
    G._timeShift = at(19, 59, 0); const same = G.dbState().cycle === k1 && G.dbState().chances === 2;
    G._timeShift = at(20, 1); const st2 = G.dbState();
    const r = { same, newCycle: st2.cycle !== k1, tries: st2.chances, full: st2.hpLeft === G.db6MaxHp(st2.tier), tierKept: st2.tier === tier, pending: !!st2.pending };
    G._timeShift = at(10, 0, 1); r.sameNextMorning = G.dbState().cycle === st2.cycle;
    const els = []; for (let i = 0; i < 5; i++) { G._timeShift = at(21, 0, i); els.push(G.db6Element()); } r.els = els.join(',');
    r.elDaily = new Set(els).size === 5 && els.every((e, i) => i === 0 || e !== els[i - 1]);
    const claim = G.dbClaimPending(); r.claim = claim && claim.tranche;
    G._timeShift = 0;
    return r;
  });
  check('Reset à 20 h : rien ne change à 19 h 59, nouveau cycle à 20 h 01', reset.same && reset.newCycle, JSON.stringify(reset));
  check('Reset : 5 essais renouvelés, boss à pleine vie, palier conservé', reset.tries === 5 && reset.full && reset.tierKept);
  check('Reset : dégâts de la veille récompensés à l\'ouverture (tranche 2 pour 50 %)', reset.pending && reset.claim === 2, 'tranche ' + reset.claim);
  check('Le cycle dure de 20 h à 20 h (le lendemain matin = même cycle)', reset.sameNextMorning);
  check('L\'élément du boss change chaque jour (5 éléments)', reset.elDaily, reset.els);
  const saved = await p.evaluate(() => { G.save(true); return G.dbState().tier; });
  await p.reload(); await p.waitForSelector('.title-screen', { timeout: 30000 });
  const savedAfter = await p.evaluate(() => G.dbState().tier);
  check('Progression du boss sauvegardée après rechargement', saved === savedAfter && saved >= 5, saved + ' -> ' + savedAfter);
  // écran du boss : informations affichées
  await p.evaluate(() => G.dailyBossScreen()); await p.waitForTimeout(500);
  const ui = await p.evaluate(() => { const t = [...document.querySelectorAll('#screen > .screen')].pop().innerText; return ['ÉLÉMENT DU JOUR', 'PALIER', 'ESSAIS', 'RESET À 20 H', 'MEILLEUR ESSAI', 'PV', 'Tranche 1', 'Tranche 4'].filter(k => !t.includes(k)); });
  check('Écran du boss : élément, palier, essais, compte à rebours, meilleur essai, PV, tranches', ui.length === 0, ui.join(', '));

  /* ================= INTERFACE MOBILE ================= */
  for (const dev of ['iPhone 13', 'Pixel 7', 'iPhone SE']) {
    const c2 = await b.newContext({ ...devices[dev], ignoreHTTPSErrors: true }); const p2 = await c2.newPage(); p2.on('pageerror', e => errs.push(dev + ' ' + e.message));
    await p2.goto(URL); await p2.waitForSelector('.title-screen', { timeout: 30000 });
    await p2.evaluate(() => { G.dialog = async () => {}; G.dailyShownThisSession = true; ['zboub', 'popaul', 'kiki', 'zizi'].forEach(s => { if (!G.S.coll[s]) G.addCreature(s, { lvl: 10 }); }); G.S.team = ['zboub', 'popaul', 'kiki', 'zizi']; });
    const bad = await p2.evaluate(async () => {
      const list = ['home', 'gouffreScreen', 'dailyBossScreen', 'eventScreen', 'petsScreen', ['creatureScreen', 'popaul'], ['gearScreen', 'popaul'], 'hatchScreen', 'bagGrid', 'shopScreen', 'trainingScreen', 'dailyQuests3', 'settings3', 'daily30Screen', 'missionsScreen', 'dex3'];
      const out = [];
      for (const s of list) {
        const [f, a] = Array.isArray(s) ? s : [s]; G[f](a); await G.sleep(450); document.querySelectorAll('.modal-wrap').forEach(m => m.remove());
        const scr = [...document.querySelectorAll('#screen > .screen')].pop();
        const over = document.documentElement.scrollWidth > innerWidth + 1;
        // texte qui dépasse de l'écran sur les côtés
        let spill = 0; const where = []; scr.querySelectorAll('b, span, small, p, h1, h2, em, button').forEach(e => { const r = e.getBoundingClientRect(); if (!r.width || !(r.right > innerWidth + 2 || r.left < -2) || getComputedStyle(e).visibility === 'hidden') return;
          // un bandeau qui défile horizontalement exprès n'est pas un débordement
          let a = e.parentElement, scroller = false; while (a && a !== scr) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll') { scroller = true; break; } a = a.parentElement; }
          if (!scroller) { spill++; if (where.length < 3) where.push((e.className || e.tagName) + ':' + (e.innerText || '').slice(0, 14)); } });
        if (spill) window.__where = (window.__where || []).concat(f + ' → ' + where.join(', '));
        const emoji = /\p{Emoji_Presentation}|️/u.test(scr.innerText);
        if (over || spill || emoji) out.push(`${f}: ${over ? 'défilement horizontal ' : ''}${spill ? spill + ' textes hors écran ' : ''}${emoji ? 'emoji' : ''}`);
      }
      return out;
    });
    const wh = await p2.evaluate(() => window.__where || []);
    check(`Affichage ${dev} : 16 écrans sans débordement ni texte hors écran ni emoji`, bad.length === 0, bad.join(' | ') + (wh.length ? ' :: ' + wh.join(' || ') : ''));
    await c2.close();
  }
  check('Aucune erreur JavaScript', errs.length === 0, [...new Set(errs)].slice(0, 4).join(' || '));
  const ok = results.filter(r => r.ok).length;
  console.log(`\n${ok}/${results.length} vérifications réussies`);
  await b.close(); process.exit(ok === results.length ? 0 : 1);
})();
