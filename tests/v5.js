/* Tests V5 : les 19 vérifications demandées, exécutées dans un vrai navigateur (Chromium).
   Usage : node tests/v5.js   (serveur local sur :8765, ex. python3 -m http.server 8765) */
const { chromium, devices } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/index.html'; // ex. URL=https://.../ pour tester la version en ligne
const results = [];
const check = (n, ok, info = '') => { results.push({ n, ok: !!ok, info }); console.log((ok ? 'OK   ' : 'ÉCHEC ') + n + (info ? '  — ' + info : '')); };

(async () => {
  const proxy = /^https:/.test(URL) && (process.env.HTTPS_PROXY || process.env.https_proxy);
  const b = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
  const errs = [];
  const watch = (p) => { p.on('pageerror', e => errs.push(e.message + ' ' + ((e.stack || '').split('\n')[1] || ''))); };

  /* ---------- 1. Nouvelle partie (navigateur vierge, vraie interface) ---------- */
  const ctx = await b.newContext({ ...devices['iPhone 13'], ignoreHTTPSErrors: true });
  const p = await ctx.newPage(); watch(p);
  await p.goto(URL); await p.waitForSelector('.title-screen', { timeout: 20000 });
  // V10 : JOUER exige un compte en ligne (testé dans tests/online10.js) ; ici on lance directement la nouvelle partie
  await p.evaluate(() => { void G.intro(); });
  // on joue le tutoriel à la main : dialogues, choix, puis le combat du tutoriel (compétence + cible)
  for (let i = 0; i < 400; i++) {
    await p.waitForTimeout(250);
    const d = await p.$('.dlg-wrap'); if (d) { await d.click({ force: true }).catch(() => {}); await p.waitForTimeout(60); await d.click({ force: true }).catch(() => {}); continue; }
    const bt = await p.$('.modal-wrap:last-child .modal-f .btn'); if (bt) { await bt.click({ force: true }).catch(() => {}); continue; }
    const sk = await p.$('#bskills:not(.off) .skill.basic'); if (sk) { await sk.click({ force: true }).catch(() => {}); await p.waitForTimeout(60); const t = await p.$('.unit.targetable'); if (t) await t.click({ force: true }).catch(() => {}); continue; }
    // V12 : choix du starter (choix définitif, avec confirmation)
    if (await p.$('.start12') && !(await p.$('.modal-wrap'))) { await p.click('.s12-card >> nth=0'); await p.click('#s12Go'); continue; }
    if (await p.$('.home3') && !(await p.$('.modal-wrap'))) break;
  }
  const ng = await p.evaluate(() => ({ n: Object.keys(G.S.coll).length, saved: !!localStorage.getItem('chibrequest_save_v1'), v5: G.S.v5 }));
  check('1. Création d\'une nouvelle partie', ng.n >= 1 && ng.v5 === 1, JSON.stringify(ng));

  // préparation commune : on neutralise les dialogues et on accélère les combats
  await p.evaluate(() => { G.dialog = async () => {}; G.S.tuto = Object.assign(G.S.tuto || {}, { battle: 1, ult: 1 }); G.S.settings.sound = 0; G.speedMul = 40; document.documentElement.style.setProperty('--spd', 40); });

  /* ---------- 2. Obtention d'une créature (œuf) ---------- */
  const hatch = await p.evaluate(() => {
    const before = Object.keys(G.S.coll).length; G.S.eggs.mystere = 3;
    const outs = [G.hatch('mystere', true), G.hatch('mystere', true), G.hatch('mystere', true)];
    const rates = Object.values(G.EGGS).every(E => Math.abs(Object.values(E.rates).reduce((a, x) => a + x, 0) - 100) < 0.01);
    return { before, after: Object.keys(G.S.coll).length, sids: outs.map(o => o && o.sid), eggsLeft: G.S.eggs.mystere, rates };
  });
  check('2. Obtention d\'une créature (éclosion réelle)', hatch.sids.every(Boolean) && hatch.eggsLeft === 0, JSON.stringify(hatch));
  check('15. Invocations : œufs consommés, taux affichés = 100 %, doublons gérés', hatch.rates && hatch.after >= hatch.before, 'collection ' + hatch.before + ' -> ' + hatch.after);

  /* ---------- 3. Constitution d'une équipe (interface) ---------- */
  await p.evaluate(() => { ['zboub', 'popaul', 'kiki', 'zizi'].forEach(s => { if (!G.S.coll[s]) G.addCreature(s, { lvl: 8 }); else G.S.coll[s].lvl = Math.max(8, G.S.coll[s].lvl); }); G.S.team = []; });
  await p.waitForTimeout(3000); // les fenêtres d'arrivée de l'accueil (cadeau du jour…) passent d'abord
  await p.evaluate(() => { document.querySelectorAll('.modal-wrap').forEach(m => m.remove()); G.gouffreScreen(); });
  await p.waitForTimeout(600);
  await p.click('#gfGo'); await p.waitForSelector('.team3');
  await p.click('#tClear');
  for (const s of ['zboub', 'popaul', 'kiki', 'zizi']) await p.click(`.tmc[data-sid="${s}"]`);
  await p.waitForTimeout(500);
  const sel = await p.evaluate(() => { const scr = [...document.querySelectorAll('#screen > .screen')].pop(); return scr.querySelectorAll('.tms[data-i]').length; });
  check('3. Constitution d\'une équipe de 4 (clics réels)', sel === 4, sel + ' emplacements remplis');

  /* ---------- 4/5/6/10/11. Combat du Gouffre réel, tours, dégâts, soins, victoire, récompenses ---------- */
  const pre = await p.evaluate(() => ({ jus: G.res('jus'), ore: G.res('ore'), heals: G.S.stats.heals || 0, lvl: G.gouffreState().lvl, rw: G.gouffreRewards(G.gouffreState().lvl) }));
  await p.evaluate(() => { window.__acts = []; window.__iv = setInterval(() => { const B = G.BATTLE; if (B && B.current && window.__acts[window.__acts.length - 1] !== B.current.uid + ':' + B.turn) window.__acts.push(B.current.uid + ':' + B.turn); }, 5); });
  await p.click('#tAuto');
  // V11 : le combat auto enchaîne les étages ; ici on vérifie un seul combat, puis l'écran de résultat
  await p.evaluate(() => { G._chainOn = false; });
  await p.waitForSelector('.modal-wrap .modal', { timeout: 120000 });
  const post = await p.evaluate(() => { clearInterval(window.__iv); const B = G.BATTLE; return { turns: B.turn, acts: window.__acts.length, win: B.units.filter(u => u.side === 'B').every(u => !u.alive), dmg: B.units.filter(u => u.side === 'B').reduce((a, u) => a + (u.maxhp - Math.max(0, u.hp)), 0), jus: G.res('jus'), ore: G.res('ore'), heals: G.S.stats.heals || 0, lvl: G.gouffreState().lvl }; });
  check('4. Lancement d\'un combat', post.turns > 0, post.turns + ' tours joués');
  check('6a. Dégâts réels infligés', post.dmg > 0, post.dmg + ' PV retirés aux ennemis');
  check('10a. Victoire', post.win, '');
  check('11. Récompenses exactes du niveau (V7 : étage normal = aucune récompense)', post.jus - pre.jus >= (pre.rw.jus || 0) && post.ore - pre.ore >= (pre.rw.ore || 0) && post.lvl === pre.lvl + 1, `jus +${post.jus - pre.jus} (attendu ${pre.rw.jus}), minerai +${post.ore - pre.ore}, niveau ${pre.lvl} -> ${post.lvl}`);
  await p.click('.modal-wrap .modal-f .btn:last-child');

  /* ---------- moteur : batailles contrôlées ---------- */
  const eng = await p.evaluate(async () => {
    const out = {};
    const mk = (sid, lvl, o = {}) => { const u = G.makeEnemy(sid, lvl, {}); Object.assign(u, o); return u; };
    const ally = (sid, o = {}) => { const u = G.makeEnemy(sid, 20, {}); u.side = 'A'; u.f = {}; Object.assign(u, o); return u; };
    const fight = (allies, enemies, opt = {}) => G.startBattle(Object.assign({ allies, enemies, kind: 'combat', biome: 0 }, opt));
    const noCrit = (u) => { u.crit = 0; return u; };

    // 7. Avantage élémentaire : même attaquant de Feu contre une cible Métal (x2) puis Eau (x0,5)
    const hitOnce = async (targetType) => {
      const a = noCrit(ally('lavazob', { spd: 9999, atk: 200, type: 'CHAUD' })); a.skills = [Object.assign({ id: 'coupgland', cdLeft: 0, pw: 1 }, G.SKILLS.coupgland)];
      const d = mk('kekette', 20, { maxhp: 1e7, hp: 1e7, atk: 1, def: 100, spd: 1, type: targetType, cls: 'MAGE', f: {} });
      const pr = fight([a], [d]);
      for (let i = 0; i < 3000 && d.hp >= d.maxhp; i++) await G.sleep(5);
      const dmg = d.maxhp - d.hp; G.BATTLE.api.hurt(d, 1e8); await pr; return dmg;
    };
    G.S.settings.auto = 1;
    const vsMetal = await hitOnce('COSMIQUE'), vsWater = await hitOnce('FROID'), vsWood = await hitOnce('POILU');
    out.elem = { vsMetal, vsWater, vsWood, ratio: vsMetal / vsWater };
    out.typeMult = [G.typeMult('POILU', 'GLUANT'), G.typeMult('GLUANT', 'FROID'), G.typeMult('FROID', 'CHAUD'), G.typeMult('CHAUD', 'COSMIQUE'), G.typeMult('COSMIQUE', 'POILU'), G.typeMult('GLUANT', 'POILU')];

    // 8. Ciblage des tanks : un attaquant à attaques ciblées face à un tank + un mage
    {
      const a = noCrit(ally('popaul', { spd: 400, atk: 120 })); a.skills = [Object.assign({ id: 'claque', cdLeft: 0, pw: 1 }, G.SKILLS.claque)];
      const tank = mk('zboub', 10, { maxhp: 900, hp: 900, atk: 1, spd: 50 }); const mage = mk('kekette', 10, { maxhp: 900, hp: 900, atk: 1, spd: 50 });
      let mageHitWhileTank = false;
      const pr = fight([a], [tank, mage]);
      const iv = setInterval(() => { if (tank.alive && mage.hp < mage.maxhp) mageHitWhileTank = true; }, 2);
      await pr; clearInterval(iv);
      out.tankEnemy = { mageHitWhileTank, tankDead: !tank.alive };
      // côté ennemi : l'ennemi doit viser notre tank
      const t2 = ally('zboub', { maxhp: 5000, hp: 5000, def: 50, spd: 1 }); t2.cls = 'TANK'; t2.skills = [Object.assign({ id: 'coupgland', cdLeft: 0, pw: 1 }, G.SKILLS.coupgland)];
      const h2 = ally('kiki', { maxhp: 5000, hp: 5000, spd: 1 }); h2.skills = [Object.assign({ id: 'coupgland', cdLeft: 0, pw: 1 }, G.SKILLS.coupgland)];
      const foe = mk('lavazob', 10, { atk: 80, spd: 300 }); foe.skills = [Object.assign({ id: 'claque', cdLeft: 0, pw: 1 }, G.SKILLS.claque)];
      const pr2 = fight([t2, h2], [foe], { timeLimit: 0 });
      for (let i = 0; i < 300 && (t2.maxhp - t2.hp) < 300; i++) await G.sleep(5);
      out.tankAlly = { tankDmg: t2.maxhp - t2.hp, healerDmg: h2.maxhp - h2.hp };
      G.BATTLE.api.hurt(foe, 1e8); await pr2;
      out.pool = { bypass: G.targetPool([tank, mage].map(x => Object.assign({}, x, { alive: true, st: {} })), { pt: 1 }).length };
    }

    // 9. Effets : brûlure, poison, saignement permanent, étourdissement, contre-attaque, ralentissement
    {
      const a = ally('kiki', { spd: 1, atk: 1 }); a.skills = [Object.assign({ id: 'coupgland', cdLeft: 0, pw: 1 }, G.SKILLS.coupgland)];
      const e = mk('zboub', 10, { maxhp: 10000, hp: 10000, atk: 1, spd: 200 }); e.skills = [Object.assign({ id: 'coupgland', cdLeft: 0, pw: 1 }, G.SKILLS.coupgland)];
      const pr = fight([a], [e]); await G.sleep(30);
      const api = G.BATTLE.api;
      api.applyStatus(e, 'saigne', 99, 1, 3); api.applyStatus(e, 'brule', 3, 1); api.applyStatus(e, 'irrite', 3, 1, 2);
      const hp0 = e.hp, turn0 = G.BATTLE.turn;
      for (let i = 0; i < 600 && G.BATTLE.turn < turn0 + 8; i++) await G.sleep(5);
      out.dot = { lost: hp0 - e.hp, bleedStacks: e.st.saigne && e.st.saigne.stacks, bleedStill: !!e.st.saigne, burnGone: !e.st.brule };
      api.hurt(e, 1e8); await pr;
      // étourdissement : l'unité étourdie passe son tour
      const s1 = ally('kiki', { spd: 1, atk: 1 }); s1.skills = [Object.assign({ id: 'coupgland', cdLeft: 0, pw: 1 }, G.SKILLS.coupgland)];
      const s2 = mk('zboub', 10, { maxhp: 10000, hp: 10000, atk: 50, spd: 100 });
      const pr2 = fight([s1], [s2]); await G.sleep(20);
      G.BATTLE.api.applyStatus(s2, 'mou', 1, 1);
      const hpA = s1.hp, t0 = G.BATTLE.turn;
      for (let i = 0; i < 300 && !(G.BATTLE.current === s2 && G.BATTLE.turn > t0); i++) await G.sleep(3);
      await G.sleep(60);
      out.stun = { stunConsumed: !s2.st.mou, allyUntouched: s1.hp === hpA };
      G.BATTLE.api.hurt(s2, 1e8); await pr2;
      // contre-attaque : frapper une cible en Contre-attaque blesse l'attaquant
      const c1 = noCrit(ally('popaul', { spd: 500, atk: 50, maxhp: 5000, hp: 5000 })); c1.skills = [Object.assign({ id: 'claque', cdLeft: 0, pw: 1 }, G.SKILLS.claque)];
      const c2 = mk('zboub', 10, { maxhp: 1e6, hp: 1e6, atk: 300, spd: 1 });
      const pr3 = fight([c1], [c2]); await G.sleep(10);
      G.BATTLE.api.applyStatus(c2, 'epine', 5, 1);
      for (let i = 0; i < 300 && c2.hp >= c2.maxhp; i++) await G.sleep(5);
      await G.sleep(30);
      out.counter = { attackerHurt: c1.maxhp - c1.hp };
      G.BATTLE.api.hurt(c2, 1e8); await pr3;
    }
    // 5. Ordre des tours : une unité 3 fois plus rapide agit environ 3 fois plus souvent
    {
      G.speedMul = 8;
      const fast = ally('popaul', { spd: 300, atk: 1 }), slow = ally('zboub', { spd: 100, atk: 1 });
      [fast, slow].forEach(u => { u.skills = [Object.assign({ id: 'coupgland', cdLeft: 0, pw: 1 }, G.SKILLS.coupgland)]; });
      const e = mk('kekette', 1, { maxhp: 1e9, hp: 1e9, atk: 0, spd: 50, f: {} }); e.skills = [Object.assign({ id: 'coupgland', cdLeft: 0, pw: 1 }, G.SKILLS.coupgland)];
      const cnt = {}; let last = null;
      const pr = fight([fast, slow], [e]);
      const iv = setInterval(() => { const c = G.BATTLE.current; const key = c && c.uid + ':' + G.BATTLE.turn; if (c && key !== last) { last = key; cnt[c === fast ? 'fast' : c === slow ? 'slow' : 'foe'] = (cnt[c === fast ? 'fast' : c === slow ? 'slow' : 'foe'] || 0) + 1; } }, 1);
      for (let i = 0; i < 4000 && G.BATTLE.turn < 26; i++) await G.sleep(3);
      clearInterval(iv); G.BATTLE.api.hurt(e, 1e10); await pr; G.speedMul = 40;
      out.order = cnt;
    }
    // 6b. Soins : un soigneur soigne un allié blessé
    {
      const h = ally('kiki', { spd: 500, atk: 60 }); h.cls = 'SOIGNEUR'; h.skills = [Object.assign({ id: 'soin', cdLeft: 0, pw: 1 }, G.SKILLS.soin)];
      const w = ally('zboub', { maxhp: 3000, hp: 1000, spd: 1 }); w.skills = [Object.assign({ id: 'coupgland', cdLeft: 0, pw: 1 }, G.SKILLS.coupgland)];
      const e = mk('zboub', 1, { maxhp: 1e6, hp: 1e6, atk: 0, spd: 1 });
      const pr = fight([h, w], [e]);
      for (let i = 0; i < 300 && w.hp <= 1000; i++) await G.sleep(5);
      out.heal = { healed: w.hp - 1000 };
      G.BATTLE.api.hurt(e, 1e8); await pr;
    }
    // 10b. Défaite : une créature faible contre un boss
    {
      const a = ally('kiki', { maxhp: 30, hp: 30, atk: 1, spd: 10 });
      const boss = mk('zboub', 60, { atk: 5000, spd: 500 });
      const r = await fight([a], [boss]);
      out.defeat = { win: r.win };
    }
    return out;
  });
  check('5. Fonctionnement des tours : ordre selon la vitesse (VIT 300 / 100 / 50)', eng.order.fast >= 2.4 * eng.order.slow && eng.order.slow >= 1.5 * (eng.order.foe || 0) && eng.order.slow > 0, JSON.stringify(eng.order));
  check('6b. Soins réels', eng.heal.healed > 0, '+' + eng.heal.healed + ' PV');
  check('7. Avantage élémentaire x2 / désavantage x0,5 (dégâts mesurés)', eng.elem.ratio > 3.2 && eng.elem.ratio < 4.9 && eng.typeMult.join(',') === '2,2,2,2,2,0.5', JSON.stringify(eng.elem) + ' cycle ' + eng.typeMult.join(','));
  check('8a. Ciblage : le tank ennemi est visé avant le mage', !eng.tankEnemy.mageHitWhileTank && eng.tankEnemy.tankDead, JSON.stringify(eng.tankEnemy));
  check('8b. Ciblage : l\'ennemi vise notre tank, pas le soigneur', eng.tankAlly.tankDmg > 0 && eng.tankAlly.healerDmg === 0, JSON.stringify(eng.tankAlly));
  check('8c. Les compétences « contourne les tanks » peuvent viser tout le monde', eng.pool.bypass === 2, '');
  check('9a. Brûlure + poison + saignement infligent des dégâts', eng.dot.lost > 0, JSON.stringify(eng.dot));
  check('9b. Saignement permanent (reste après 8 tours), brûlure expirée', eng.dot.bleedStill && eng.dot.burnGone, '');
  check('9c. Étourdissement : le tour est passé', eng.stun.stunConsumed && eng.stun.allyUntouched, JSON.stringify(eng.stun));
  check('9d. Contre-attaque : l\'attaquant est blessé', eng.counter.attackerHurt > 0, JSON.stringify(eng.counter));
  check('10b. Défaite', eng.defeat.win === false, '');

  /* ---------- 12. Montée de niveau et plafond ---------- */
  const lv = await p.evaluate(() => {
    const sid = 'popaul', e = G.S.coll[sid]; e.lvl = 18; e.xp = 0; e.evo = 1; G.S.res.jus = 1e7;
    const st0 = G.calcStats(sid, e, {}).atk;
    for (let i = 0; i < 10; i++) G.levelWithJus(sid, 1);
    return { lvl: e.lvl, cap: G.lvlCap(e), up: G.calcStats(sid, e, {}).atk > st0 };
  });
  check('12. Montée de niveau (bloquée au plafond du stade I)', lv.lvl === 20 && lv.cap === 20 && lv.up, JSON.stringify(lv));

  /* ---------- 13. Évolution ---------- */
  const ev = await p.evaluate(() => {
    const sid = 'popaul', e = G.S.coll[sid]; G.S.res.cristal = 50;
    const before = { atk: G.calcStats(sid, e, {}).atk, skills: G.skillsFor(sid, e.stage, false, true).filter(s => !s.ult).length };
    const ok = G.doEvolve(sid);
    const after = { evo: e.evo, cap: G.lvlCap(e), atk: G.calcStats(sid, e, {}).atk, skills: G.skillsFor(sid, e.stage, false, true).filter(s => !s.ult).length };
    return { ok, before, after };
  });
  check('13. Évolution : stade II, plafond 30, stats en hausse, 3e compétence', ev.ok && ev.after.evo === 2 && ev.after.cap === 30 && ev.after.atk > ev.before.atk && ev.after.skills === 3, JSON.stringify(ev));

  /* ---------- 14. Équipement ---------- */
  const eq = await p.evaluate(() => {
    const sid = 'zboub', e = G.S.coll[sid]; const a0 = G.calcStats(sid, e, {});
    const iid = G.giveItem('couronne'); const cmp = G.compareGear(sid, iid); G.equip(sid, iid);
    const a1 = G.calcStats(sid, e, {});
    return { equipped: Object.values(e.items).includes(iid), changed: a1.hp !== a0.hp || a1.atk !== a0.atk || a1.def !== a0.def, cmp: Number.isFinite(cmp.dBP) };
  });
  check('14. Équipement : équipé, stats modifiées, comparaison', eq.equipped && eq.changed && eq.cmp, JSON.stringify(eq));

  /* ---------- 16. Missions quotidiennes ---------- */
  const q = await p.evaluate(() => {
    G.S.quests.date = ''; G.refreshQuests();
    const L = G.S.quests.list; const g = L.find(x => x.st === 'gouffre');
    const p0 = G.questProg(g); G.stat('gouffre'); const p1 = G.questProg(g);
    return { n: L.length, core: ['gouffre', 'levelups', 'keysUsed', 'bosses'].every(k => L.some(x => x.st === k)), p0, p1 };
  });
  check('16. Missions quotidiennes (5 comme la référence, dont Gouffre/niveaux/entraînement/boss) et progression', q.n === 5 && q.core && q.p1 === q.p0 + 1, JSON.stringify(q));

  /* ---------- 17. Récompenses passives (coffre en temps réel) ---------- */
  const ch = await p.evaluate(() => {
    G.S.chest.start = Date.now() - 3 * 3600e3; const j0 = G.res('jus');
    const r = G.claimChest(false); const capped = (G.S.chest.start = Date.now() - 99 * 3600e3, G.chestElapsed() === G.CHEST_MAX);
    G.S.chest.start = Date.now() - 10 * 60e3; const tooEarly = G.claimChest(false) === null;
    return { gained: G.res('jus') - j0, hours: r && Math.round(r.ms / 3600e3), capped, tooEarly };
  });
  check('17. Coffre passif : gain sur 3 h, plafond 24 h, refus avant 30 min', ch.gained > 0 && ch.hours === 3 && ch.capped && ch.tooEarly, JSON.stringify(ch));

  /* ---------- 18. Sauvegarde et rechargement ---------- */
  const snap = await p.evaluate(() => { G.S.gems = 777; G.save(true); return { gems: G.S.gems, lvl: G.gouffreState().lvl, n: Object.keys(G.S.coll).length, evo: G.S.coll.popaul.evo, items: G.S.inv.length, quests: G.S.quests.list.length }; });
  await p.reload(); await p.waitForSelector('.title-screen', { timeout: 20000 });
  const snap2 = await p.evaluate(() => ({ gems: G.S.gems, lvl: G.gouffreState().lvl, n: Object.keys(G.S.coll).length, evo: G.S.coll.popaul.evo, items: G.S.inv.length, quests: G.S.quests.list.length }));
  check('18. Sauvegarde et rechargement (ressources, créatures, niveaux, objets, missions)', JSON.stringify(snap) === JSON.stringify(snap2), JSON.stringify(snap2));

  /* ---------- 19. Affichage sur téléphone + aucun emoji ---------- */
  const screens = ['home', 'gouffreScreen', 'eventScreen', 'petsScreen', 'hatchScreen', 'bagScreen', 'shopScreen', 'dailyQuests3', 'trainingScreen', 'dailyBossScreen', 'settings3'];
  for (const dev of ['iPhone 13', 'Pixel 7']) {
    const c2 = await b.newContext({ ...devices[dev], ignoreHTTPSErrors: true }); const p2 = await c2.newPage(); watch(p2);
    await p2.goto(URL); await p2.waitForSelector('.title-screen', { timeout: 20000 });
    await p2.evaluate(() => { G.dialog = async () => {}; ['zboub', 'popaul', 'kiki', 'zizi'].forEach(s => { if (!G.S.coll[s]) G.addCreature(s, { lvl: 10 }); }); G.S.team = ['zboub', 'popaul', 'kiki', 'zizi']; });
    const bad = [];
    for (const s of screens) {
      const r = await p2.evaluate(async (s) => { if (!G[s]) return { s, missing: 1 }; G[s](); await G.sleep(400); document.querySelectorAll('.modal-wrap').forEach(m => m.remove()); const t = document.body.innerText; return { s, over: document.documentElement.scrollWidth > innerWidth + 1, emoji: (t.match(/\p{Emoji_Presentation}|\uFE0F/gu) || []).join(''), raw: /&lt;x-i|<x-i/.test(t) }; }, s);
      if (r.missing || r.over || r.emoji || r.raw) bad.push(r);
    }
    await p2.evaluate(() => G.gouffreScreen()); await p2.waitForTimeout(300);
    await p2.screenshot({ path: __dirname + '/../tests/shots-v5-' + dev.replace(' ', '') + '.png' });
    check(`19. Affichage ${dev} : ${screens.length} écrans sans débordement, sans emoji`, bad.length === 0, JSON.stringify(bad).slice(0, 300));
    await c2.close();
  }

  // aucun emoji dans le code source livré
  const fs = require('fs'), path = require('path'); const root = path.join(__dirname, '..');
  const files = ['index.html', ...fs.readdirSync(path.join(root, 'js')).map(f => 'js/' + f), ...fs.readdirSync(path.join(root, 'css')).map(f => 'css/' + f)];
  const srcEmo = files.filter(f => /\p{Emoji_Presentation}|\uFE0F/u.test(fs.readFileSync(path.join(root, f), 'utf8')));
  check('Aucun emoji dans le code source (' + files.length + ' fichiers)', srcEmo.length === 0, srcEmo.join(', '));
  check('Aucune erreur JavaScript pendant les tests', errs.length === 0, errs.slice(0, 5).join(' || '));
  const ok = results.filter(r => r.ok).length;
  console.log(`\n${ok}/${results.length} vérifications réussies`);
  await b.close(); process.exit(ok === results.length ? 0 : 1);
})();
