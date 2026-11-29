/* Simulation économique : N semaines d'un joueur régulier (~30-40 min/jour).
   Revenus = formules réelles du jeu, dépenses = coûts réels. Combats non simulés : la progression
   d'étage est estimée selon le niveau moyen de l'équipe.
   Usage : node tests/economy.js [jours] [profil: assidu|casual] */
const { chromium } = require('playwright');
const DAYS = +(process.argv[2] || 42), PROFILE = process.argv[3] || 'assidu';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 }); await p.waitForTimeout(300);
  const out = await p.evaluate(({ DAYS, PROFILE }) => {
    G.save = () => {}; G.toast = () => {}; G.checkAch = () => {};
    const casual = PROFILE === 'casual';
    G.S.coll = {}; G.S.inv = []; G.S.stats = {}; G.S.gems = 300; G.S.poils = 0;
    G.S.res = { jus: 2000, ore: 500, cristal: 3, eclat: 0, gland: 0, frag: 0, keys: 10, dust: 0 };
    const team = ['zboub', 'popaul', 'kiki', 'zizi'];
    team.forEach(s => G.addCreature(s, { lvl: 1, shiny: false }));
    G.S.team = team.slice();
    const log = [], spent = {}, earned = {};
    const earn = (o, m = 1) => { for (const k in o) earned[k] = (earned[k] || 0) + Math.round(o[k] * m); G.addRes(o, m); };
    const spend = (o) => { for (const k in o) spent[k] = (spent[k] || 0) + o[k]; };
    const avgLvl = () => team.reduce((a, s) => a + G.S.coll[s].lvl, 0) / team.length;
    const bp0 = G.BP_PTS; let bpPts = 0, eggsOpened = 0, blocked = {};
    for (let d = 1; d <= DAYS; d++) {
      const L = avgLvl();
      const floors = Math.min(5, 1 + Math.floor(L / 7));
      const runs = casual ? 1 : 2;
      // expéditions
      for (let r = 0; r < runs; r++) {
        for (let f = 1; f <= floors; f++) {
          const kills = 9, lvlSum = 3 * (1 + (f - 1) * 3.6);
          for (let c = 0; c < 4; c++) earn(G.ECO.runCombat(c === 3 && f % 2 ? 'elite' : 'combat', f, 3, lvlSum));
          earn(G.ECO.runCombat('boss', f, 1, lvlSum)); earn(G.ECO.runBoss(f));
          team.forEach(s => { G.gainXp(s, (10 + lvlSum * 9) * 5); G.S.coll[s].bat = (G.S.coll[s].bat || 0) + 5; });
          G.S.stats.floorsCleared = (G.S.stats.floorsCleared || 0) + 1; G.S.stats.bosses = (G.S.stats.bosses || 0) + 1;
        }
        earn(G.ECO.runEnd(floors, floors));
        G.statMax('maxFloor', floors);
        if (Math.random() < 0.3) { const it = G.rollItem(0.5); G.giveItem(it); }
        bpPts += 3 * 5 * floors + 15 * floors;
      }
      // coffre (récolté en 24 h)
      G.S.chest = { start: Date.now() - 86400000, carry: G.S.chest.carry || {} };
      const ch = G.claimChest(false); for (const k in ch.res) earned[k] = (earned[k] || 0) + ch.res[k];
      bpPts += 5;
      // calendrier, quêtes
      const cal = G.DAILY30[(d - 1) % 30]; earn(cal);
      earn({ gems: 220 }); if (!casual) earn({ gems: 80, egg_mystere: 1 }); bpPts += casual ? 45 : 105;
      // clés : 5 XP train + 5 donjon de boss (Normal)
      const keys = casual ? 4 : 10;
      for (let k = 0; k < keys; k++) {
        if (k % 2 === 0) earn({ jus: G.ECO.xpTrain(L, 1) });
        else { earn(G.ECO.bossDung(L, 1)); if (Math.random() < 0.5) G.giveItem(G.rollItem(0.5)); }
        bpPts += 5;
      }
      // boss du jour : 5 essais Normal, palier selon progression
      const tries = casual ? 2 : 5;
      earn(G.ECO.dbPart(L), tries); team.forEach(s => G.S.coll[s].dbk = (G.S.coll[s].dbk || 0) + tries);
      const tier = L < 10 ? 1 : 2; earn(G.dbRewards(tier, 0)); bpPts += 10 * tries;
      // battle pass (récompenses gratuites)
      const lvBefore = Math.min(G.BP_LEVELS, Math.floor((bpPts - (casual ? 45 : 105) - 10 * tries - 5 * keys - 5) / bp0) + 1);
      const lvNow = Math.min(G.BP_LEVELS, Math.floor(bpPts / bp0) + 1);
      for (let l = lvBefore + 1; l <= lvNow; l++) earn(G.bpReward(l, false));
      // œufs
      while ((G.S.eggs.mystere || 0) > 0) { G.hatch('mystere', true); eggsOpened++; }
      // ---- dépenses (gourmandes) ----
      for (let pass = 0; pass < 3; pass++) team.forEach(s => {
        const e = G.S.coll[s];
        const lv0 = e.lvl, jus0 = G.res('jus'); G.levelWithJus(s, 3); if (e.lvl > lv0) spend({ jus: jus0 - G.res('jus') });
        let g = 0; while (G.canEvolve(s) && g++ < 3) { const c = G.evoCheck(s); spend({ cristal: c.R.cristal, jus: c.R.jus }); G.doEvolve(s); }
        const ac = G.ascCheck(s); if (ac.ok) { spend({ eclat: ac.R.eclat, ore: ac.R.ore }); G.doAscend(s); }
        else if (!ac.max) ac.checks.filter(c => !c.ok).forEach(c => { blocked['asc:' + c.n.replace(/\d+/g, 'N')] = (blocked['asc:' + c.n.replace(/\d+/g, 'N')] || 0) + 1; });
        const ec = G.evoCheck(s); if (!ec.max && !ec.ok) ec.checks.filter(c => !c.ok).forEach(c => { const k = 'evo:' + c.n.replace(/[\d.,K]+/g, 'N'); blocked[k] = (blocked[k] || 0) + 1; });
      });
      // équipement : équipe les meilleurs objets, monte leur niveau avec 40% du minerai
      team.forEach(s => { for (const slot in G.SLOTS) { const cands = G.S.inv.filter(i => G.ITEMS[i.id].slot === slot && (!G.itemOwner(i.iid) || G.itemOwner(i.iid) === s)); if (!cands.length) continue; const best = cands.sort((a, b) => G.compareGear(s, b.iid).dBP - G.compareGear(s, a.iid).dBP)[0]; if (G.compareGear(s, best.iid).dBP > 0) G.equip(s, best.iid); } });
      const reserve = team.reduce((m, s2) => { const c = G.ascCheck(s2); return c.max ? m : Math.max(m, c.R.ore); }, 0);
      let oreBudget = Math.max(0, G.res('ore') - reserve) * 0.4;
      team.forEach(s => G.itemsOf(G.S.coll[s]).forEach(it => { let c = G.itemLvCost(it); while (oreBudget >= c && (it.lv || 0) < G.itemMaxLv(it)) { G.pay({ ore: c }); spend({ ore: c }); oreBudget -= c; it.lv = (it.lv || 0) + 1; G.applySubUps(it); c = G.itemLvCost(it); } }));
      // entraînement avec le reste
      let tg = 0; while (tg++ < 40) { let did = false; team.forEach(s => { const st = ['atk', 'hp', 'def', 'spd'][tg % 4]; const lv = (G.S.coll[s].train || {})[st] || 0; const c = G.trainCost(lv); if (G.res('ore') - c.ore >= reserve && G.canPay(c) && G.doTrain(s, st)) { spend(c); did = true; } }); if (!did) break; }
      // recyclage des objets communs non équipés
      G.recycle(G.S.inv.filter(i => G.itR(i) === 'C' && !G.itemOwner(i.iid)).map(i => i.iid));
      if (d % 7 === 0 || d === 1 || d === 3) {
        const cs = team.map(s => G.S.coll[s]);
        log.push({ jour: d, niv: +(avgLvl()).toFixed(1), stade: +(cs.reduce((a, e) => a + e.evo, 0) / 4).toFixed(1), asc: +(cs.reduce((a, e) => a + e.asc, 0) / 4).toFixed(2), train: Math.round(cs.reduce((a, e) => a + G.trainUsed(e), 0) / 4), objNiv: +(G.S.inv.filter(i => G.itemOwner(i.iid)).reduce((a, i) => a + (i.lv || 0) + 1, 0) / Math.max(1, G.S.inv.filter(i => G.itemOwner(i.iid)).length)).toFixed(1), puissance: Math.round(G.teamBP(team)), etages: floors, bp: lvNow,
          stock: { jus: G.fmtK(G.res('jus')), ore: G.fmtK(G.res('ore')), cristal: G.res('cristal'), eclat: G.res('eclat'), gland: G.res('gland'), dust: G.res('dust'), gems: G.S.gems, poils: G.S.poils, frag: G.res('frag') }, espèces: Object.keys(G.S.coll).length, oeufs: eggsOpened });
      }
    }
    const topBlocks = Object.entries(blocked).sort((a, b) => b[1] - a[1]).slice(0, 8);
    return { log, topBlocks, earned, spent };
  }, { DAYS, PROFILE });
  console.log(`=== Simulation ${PROFILE}, ${DAYS} jours ===`);
  out.log.forEach(l => console.log(`J${String(l.jour).padStart(2)} | niv ${l.niv} | stade ${l.stade} | asc ${l.asc} | entr ${l.train} | obj niv ${l.objNiv} | puiss ${l.puissance} | étages ${l.etages} | BP ${l.bp} | esp ${l.espèces} | stock ${JSON.stringify(l.stock)}`));
  console.log('Blocages les plus fréquents (créature×jour) :', JSON.stringify(out.topBlocks));
  console.log('Gagné :', JSON.stringify(out.earned));
  console.log('Dépensé :', JSON.stringify(out.spent));
  await b.close();
})();
