/* Simulation de progression V12, jour par jour, avec les vraies fonctions du jeu (stats, ennemis, coffres, Bulbiz, XP,
   équipement, récompenses du Gouffre). Combat : gagné si puissance d'équipe ≥ rapport étalonné × puissance ennemie
   (étalonnage sur de vrais combats : tools/calib12.js).
   node tools/sim12.js [jours]  (serveur local :8765) */
const { chromium } = require('playwright');
const DAYS = +(process.argv[2] || 400);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto(process.env.URL || 'http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 });
  const res = await p.evaluate((DAYS) => {
    const PROFILES = [
      { n: 'Occasionnel', min: 20, chests: 2, dboss: 0.6 },
      { n: 'Régulier', min: 60, chests: 3, dboss: 1 },
      { n: 'Acharné', min: 180, chests: 4, dboss: 1 },
    ];
    const RATIO = (evo) => evo <= 3 ? 1.08 : evo <= 5 ? 0.95 : 0.8;   // étalonné (tools/calib12.js)
    const SEC_PER_FLOOR = 30;
    G.save = () => {}; G.cloudSync = () => {}; G.sfx = () => {}; G.toast = () => {};
    const fresh = () => { localStorage.removeItem('chibrequest_save_v1'); G.load(); G.save = () => {}; };
    const out = [];
    for (const P of PROFILES) {
      fresh();
      let team = ['zboub', 'popaul', 'kiki', 'zizi']; team.forEach(s => G.addCreature(s)); G.S.team = team.slice(); let stall = 0, lastBest = 0, switched = 0;
      G.gouffreState(); G.S.gouffre.lvl = 1; G.S.gouffre.best = 0; G.S.gems = 300; const g = { get best() { return G.S.gouffre.best; }, set lvl(v) { G.S.gouffre.lvl = v; } };
      const foeCache = new Map(); const foeBP = (n) => { if (!foeCache.has(n)) foeCache.set(n, G.gouffreFoes(n).map(G.foeInfo).reduce((a, f) => a + f.bp, 0)); return foeCache.get(n); };
      const ms = {}; const mark = (k, d) => { if (ms[k] === undefined) ms[k] = d; };
      let blockedBulbiz = 0, blockedXp = 0, T = 1, log = [];
      const minEvo = () => Math.min(...team.map(s => G.S.coll[s].evo || 1));
      const equipBest = () => {
        const ord = { C: 0, R: 1, E: 2, L: 3, M: 4 };
        const inv = G.S.inv.slice().sort((a, b) => ord[G.itR(b)] - ord[G.itR(a)] || (b.lv || 0) - (a.lv || 0));
        for (const s of team) { const e = G.S.coll[s]; e.items = e.items || {}; }
        for (const it of inv) { if (G.itemOwner(it.iid)) continue; for (const s of team) { const e = G.S.coll[s], type = G.itemType(it), pos = G.ITYPE[type].pos.find(pp => !e.items[pp]); if (pos) { G.equip(s, it.iid, pos); break; } } }
      };
      const spendOre = () => { for (let k = 0; k < 400; k++) { const eq = G.S.inv.filter(it => G.itemOwner(it.iid) && (it.lv || 0) < G.itemMaxLv(it) - 1).sort((a, b) => G.itemLvCost(a) - G.itemLvCost(b)); const it = eq[0]; if (!it) return; const c = G.itemLvCost(it); if (G.res('ore') < c) return; G.S.res.ore -= c; it.lv = (it.lv || 0) + 1; } };
      const giveItem = (floor) => { const r = floor >= 600 ? 'L' : floor >= 250 ? 'E' : floor >= 60 ? 'R' : 'C'; G.giveItem(G.randomItemOfRarity(r)); };
      for (let day = 1; day <= DAYS; day++) {
        const L = Math.round(team.reduce((a, s) => a + G.S.coll[s].lvl, 0) / 4), best = g.best;
        // coffre du jardin (ouvert plusieurs fois par jour)
        for (let c = 0; c < P.chests; c++) {
          const msx = 24 * 3600e3 / P.chests, loot = G.chestLoot(msx); G.addRes(loot.out);
          for (let i = 0; i < loot.items; i++) giveItem(best);
          const C = G.BULBIZ_LOOT.chests.idle, rolls = Math.max(C.minRolls, Math.min(C.maxRolls, Math.floor(msx / (C.rollsPerHours * 3600e3))));
          G.grantChest(G.rollBulbiz(rolls, Math.max(1, best), C.cap));
        }
        // boss quotidien (coffre de palier) et clés d'entraînement
        if (Math.random() < P.dboss) { G.grantChest(G.rollBulbiz(G.BULBIZ_LOOT.chests.boss.rolls(T), Math.max(1, best), G.BULBIZ_LOOT.chests.boss.cap)); G.addRes({ ore: 150 + 15 * L * 3, jus: G.ECO.xpTrain(L, 1) }); if (day % 2 === 0) T = Math.min(30, T + 1); }
        const keys = P.min >= 60 ? 10 : 6;
        G.addRes({ jus: G.ECO.xpTrain(L, 1) * Math.ceil(keys * 0.6), ore: G.ECO.bossDung(L, 1).ore * Math.floor(keys * 0.4) });
        // dépenses : niveaux (Goutte), équipement (poils)
        for (let r = 0; r < 300; r++) { let any = false; for (const s of team) if (G.levelWithJus(s, 1)) any = true; if (!any) break; }
        equipBest(); spendOre();
        // évolutions
        let atCap = 0, noBz = 0;
        for (const s of team) { const e = G.S.coll[s], c = G.evoCheck(s); if (c.max) continue; if (e.lvl >= G.lvlCap(e)) { atCap++; if (c.ok) G.doEvolve(s); else noBz++; } }
        if (noBz) blockedBulbiz++; else if (atCap === 0) blockedXp++;
        const fe = minEvo(); for (let f = 2; f <= 7; f++) if (fe >= f) mark('forme ' + f, day);
        // ascension du Gouffre
        let battles = Math.floor(P.min * 60 / SEC_PER_FLOOR);
        const tbp = G.teamBP(team);
        while (battles-- > 0 && g.best < G.FLOOR_MAX) { const n = g.best + 1; if (tbp < RATIO(fe) * foeBP(n)) break; G.gouffreWin(n, team); g.lvl = n + 1; if (G.gouffreKind(n) !== 'normal' && Math.random() < 0.5) giveItem(n); }
        for (const f of [50, 160, 380, 620, 1000, 2000, 3000, 5000, 7500, 10000]) if (g.best >= f) mark('étage ' + f, day);
        // mur durable avec une équipe au maximum : le joueur invoque et fait évoluer une meilleure équipe (légendaires, puis mythiques)
        stall = g.best > lastBest ? 0 : stall + 1; lastBest = g.best;
        if (stall >= 5 && fe >= 7 && switched < 2) {
          const old = team; team = switched === 0 ? ['jeanmichel', 'teubinator', 'maitrezobi', 'popol'] : ['zeus', 'bitezilla', 'teubinator', 'maitrezobi'];
          team.forEach(s => { if (!G.S.coll[s]) G.addCreature(s); });
          old.forEach(s => { const e = G.S.coll[s]; if (!team.includes(s)) e.items = {}; });
          G.S.team = team.slice(); switched++; stall = 0; mark('nouvelle équipe ' + switched, day);
        }
        if ([7, 14, 30, 60, 90, 120, 180, 240, 300, 365].includes(day)) log.push({ jour: day, étage: g.best, niveau: L, forme: fe, bulbiz: G.BULBIZ_KEYS.map(k => G.res(k)).join('/') });
      }
      out.push({ profil: P.n, jalons: ms, bloquéBulbiz: blockedBulbiz, log });
    }
    return out;
  }, DAYS);
  for (const r of res) { console.log(`\n=== ${r.profil} === (jours bloqués faute de Bulbiz : ${r.bloquéBulbiz})`); console.log('jalons (jour) :', JSON.stringify(r.jalons)); console.table(r.log); }
  await b.close();
})();
