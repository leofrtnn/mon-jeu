/* Audit des systèmes v4 (équipement, synergies, combos, boss, événements, cache SVG).
   Usage : node tests/audit_v4.js  (serveur local sur :8765) */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 860 } });
  p.on('console', m => { if (m.text().startsWith('[boss]')) console.log(m.text()); });
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 }); await p.waitForTimeout(300);
  const report = await p.evaluate(async () => {
    const fails = [], ok = []; const check = (n, c, i = '') => (c ? ok : fails).push(n + (c ? '' : ' — ' + i));
    G.save = () => {}; G.toast = () => {}; G.S.settings.sound = 0; G.dialog = async () => {}; G.S.tuto.battle = 1; G.S.tuto.ult = 1;
    G.S.coll = {}; G.S.inv = []; G.addCreature('popaul', { lvl: 30 }); const e = G.S.coll.popaul;
    // instances
    const iid = G.giveItem('couronne'); const it = G.S.inv.find(i => i.iid === iid);
    check('Nouvel objet : set + sous-stats + effet légendaire (L)', it.set && it.subs.length === 4 && !!it.leg, JSON.stringify(it));
    const ic = (() => { const _n = G.giveItem('slip'); return G.S.inv.find(i => i.iid === _n); })();
    check('Objet commun : 1 sous-stat, pas d\'effet légendaire', ic.subs.length === 1 && !ic.leg, JSON.stringify(ic));
    const ix = (() => { const _n = G.giveItem('cornezob'); return G.S.inv.find(i => i.iid === _n); })();
    check('Objet de boss : set Trophée', ix.set === 'trophee', ix.set);
    // stats : sous-stats et sets
    const base = G.calcStats('popaul', e, {});
    G.equip('popaul', ic.iid); ic.subs = [{ k: 'atk', v: 0.1 }];
    const w = G.calcStats('popaul', e, {});
    check('Sous-stat ATK +10% appliquée', w.atk > base.atk * 1.09, base.atk + ' → ' + w.atk);
    const pieces = ['bonnet', 'gourmette', 'haltere', 'chaussette'].map(id => { const i2 = G.giveItem(id, { set: 'furie' }); const o = G.S.inv.find(x => x.iid === i2); o.subs = []; o.leg = null; return o; });
    pieces.forEach(o => G.equip('popaul', o.iid));
    check('4 emplacements remplis', Object.keys(e.items).length === 4, JSON.stringify(e.items));
    check('Set 4 pièces compté', G.setCounts(e).furie === 4, JSON.stringify(G.setCounts(e)));
    const s4 = G.calcStats('popaul', e, {});
    check('Bonus 4 pièces (vol de vie) actif', (s4.f.lifesteal || 0) >= 0.08, s4.f.lifesteal);
    // comparaison
    const better = (() => { const _n = G.giveItem('couronne'); return G.S.inv.find(x => x.iid === _n); })(); const d = G.compareGear('popaul', better.iid);
    check('Comparaison : calcule un écart de puissance', Number.isFinite(d.dBP), d.dBP);
    // évolution d'objet / reforge / recyclage
    Object.assign(G.S.res, { ore: 1e6, cristal: 99, dust: 999 });
    const ac = (() => { const _n = G.giveItem('bonnet'); return G.S.inv.find(x => x.iid === _n); })(); ac.lv = 9; const k0 = G.itemK(ac);
    check('Éveil commun → rare', G.awaken(ac) && G.itR(ac) === 'R' && ac.subs.length === 2, G.itR(ac) + ' ' + ac.subs.length);
    check('Éveil augmente les stats principales', G.itemK(ac) > k0, k0 + ' → ' + G.itemK(ac));
    const before = JSON.stringify(ac.subs[0]); G.reforgeSub(ac, 0);
    check('Reforge : coûte de la poussière', G.res('dust') < 999, G.res('dust'));
    ac.lv = 20; ac.subUp = 0; const v0 = ac.subs.reduce((a, s) => a + s.v, 0); G.applySubUps(ac);
    check('Sous-stats améliorées tous les 5 niveaux (4 fois au niv 20)', ac.subUp === 4 && ac.subs.reduce((a, s) => a + s.v, 0) > v0, ac.subUp);
    const dust0 = G.res('dust'); const nInv = G.S.inv.length; const rec = (() => { const _n = G.giveItem('baskets'); return G.S.inv.find(x => x.iid === _n); })();
    G.recycle([rec.iid]);
    check('Recyclage : objet supprimé et poussière gagnée', G.S.inv.length === nInv && G.res('dust') > dust0, G.S.inv.length + ' ' + G.res('dust'));
    const lockIt = (() => { const _n = G.giveItem('baskets'); return G.S.inv.find(x => x.iid === _n); })(); lockIt.lock = true; G.recycle([lockIt.iid]);
    check('Recyclage : objet verrouillé protégé', !!G.S.inv.find(x => x.iid === lockIt.iid), '');
    G.recycle([pieces[0].iid]);
    check('Recyclage : objet équipé protégé', !!G.S.inv.find(x => x.iid === pieces[0].iid), '');
    // synergies
    const syn = G.synergies(['zboub', 'popaul', 'kiki', 'vergette']);
    check('Duo Frères Burnes détecté', syn.some(s => s.n === 'Les Frères Burnes'), syn.map(s => s.n).join(','));
    check('Duo Clinique détecté', syn.some(s => s.n === 'Clinique du Gland'), '');
    check('Passif de chef (Gardien) actif', syn.some(s => s.cat === 'Chef' && s.n.includes('Gardien')), '');
    const syn4 = G.synergies(['zboub', 'jeanmichel', 'teub', 'engin']);
    check('Faction x4 (Ordre du Gland) = bonus doublé', syn4.some(s => s.cat === 'Faction' && s.m.def >= 0.24), JSON.stringify(syn4.filter(s => s.cat === 'Faction')));
    check('Arc-en-Zob (4 éléments)', G.synergies(['zboub', 'popaul', 'kiki', 'zizi']).some(s => s.n === 'Arc-en-Zob'), '');
    check('Combo de compétences détecté', !!G.skillCombo('glace', { p: 1, el: 'CHAUD', id: 'boule' }, { type: 'FROID', cls: 'MAGE' }), '');
    // cache SVG : identifiants uniques
    const a1 = G.speciesSVG('zboub', 0), a2 = G.speciesSVG('zboub', 0);
    const id1 = (a1.match(/id="(k\d+)s"/) || [])[1], id2 = (a2.match(/id="(k\d+)s"/) || [])[1];
    check('Cache SVG : identifiants uniques par instance', id1 && id2 && id1 !== id2, id1 + ' ' + id2);
    check('Cache SVG : aucune référence orpheline', !/__U__/.test(a1) && (a1.match(/url\(#(k\d+)/g) || []).every(u => u.includes(id1)), '');
    check('Cache SVG : couleurs hexadécimales intactes', G.creatureSVG(Object.assign({}, G.SPECIES.jeanmichel.lk, { ex: ['cape'] })).includes('#c0163f'), '');
    // nouveaux boss du jour : combats réels
    G.speedMul = 500; G.S.settings.auto = 1;
    ['zboub', 'popaul', 'kiki', 'zizi'].forEach(s => G.addCreature(s, { lvl: 20 }));
    const results = [];
    for (const B of G.DAILY_BOSSES) {
      const sids = ['zboub', 'popaul', 'kiki', 'zizi'];
      const u = G.makeEnemy('db_' + B.id, 20, { boss: true }); u.mech = B.mech; u.maxhp = 4000; u.hp = 4000;
      const allies = sids.map(s => G.unitFromColl(s, null, G.synergies(sids)));
      const t0 = Date.now(); const res = await G.startBattle({ allies, enemies: [u], kind: 'boss', daily: 1, timeLimit: 12, biome: 4 }); console.log('[boss] ' + B.id + ' ' + Math.round(res.bossDmg) + ' dmg, ' + G.BATTLE.turn + ' tours, ' + (Date.now() - t0) + ' ms');
      results.push(B.id + ':' + Math.round(res.bossDmg));
    }
    check('12 boss du jour jouables sans erreur', results.length === 12, results.join(' '));
    // armure : le Titan subit beaucoup moins de dégâts
    const dmgOf = results.reduce((o, r) => { const [k, v] = r.split(':'); o[k] = +v; return o; }, {});
    const fightTitan = async (mech) => { const sids = ['zboub', 'popaul', 'kiki', 'zizi']; let tot = 0; for (let k = 0; k < 2; k++) { const u = G.makeEnemy('db_titan', 20, { boss: true }); u.mech = mech; u.maxhp = 50000; u.hp = 50000; const allies = sids.map(s => G.unitFromColl(s, null, G.synergies(sids))); const r = await G.startBattle({ allies, enemies: [u], kind: 'boss', daily: 1, timeLimit: 8, biome: 4 }); tot += r.bossDmg; } return tot; };
    const withArmor = await fightTitan('armor'), without = await fightTitan('none');
    check('Mécanique d\'armure : le Titan blindé subit beaucoup moins de dégâts', withArmor < without * 0.6, Math.round(withArmor) + ' vs ' + Math.round(without));
    // événements à embranchements
    G.RUN = { floor: 2, gold: 500, asc: 0, ch: [], relics: [], party: [{ sid: 'popaul', hpPct: 1, mods: {}, active: true }], stats: { events: 0, kills: 0, gold: 0, recruits: 0, damage: 0 } };
    G.choose = async () => 0; G.alert = async () => 0; G.revealCreature = async () => 0; G.perkPrompt = async () => 0;
    let depthMax = 0, evErr = 0;
    const walk = async (ev, d) => { depthMax = Math.max(depthMax, d); for (const o of ev.o) { try { const r = await o.f(); if (r && r.next) await walk(r.next, d + 1); } catch (x) { evErr++; window.__evErr = (window.__evErr || []).concat(ev.t + ' / ' + o.l + ' : ' + x.message); } } };
    for (const ev of G.EVENTS) await walk(ev, 1);
    check('Tous les événements (et branches) s\'exécutent', evErr === 0, evErr + ' erreurs : ' + (window.__evErr || []).join(' || '));
    check('Événements à embranchements (profondeur ≥ 3)', depthMax >= 3, depthMax);
    check('Salles rares enregistrées', ['library', 'tavern', 'well', 'cursed'].every(k => typeof G.RARE_ROOMS[k] === 'function' && G.NODE[k]), '');
    // migration v3 → v4
    const v3inv = [{ iid: 1, id: 'slip', lv: 3 }]; G.S.inv = v3inv; G.migrate();
    check('Migration v3 → v4 : objets complétés (set, sous-stats)', G.S.inv[0].set && G.S.inv[0].subs.length === 1 && G.S.inv[0].lv === 3, JSON.stringify(G.S.inv[0]));
    G.RUN = null;
    return { fails, ok: ok.length };
  });
  console.log(`✅ ${report.ok} vérifications v4 réussies`);
  report.fails.forEach(f => console.log('❌ ' + f));
  if (errs.length) console.log('Erreurs JS :', errs.slice(0, 8));
  await b.close(); process.exit(report.fails.length || errs.length ? 1 : 0);
})();
