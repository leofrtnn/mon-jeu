/* Simulation d'équilibrage : plusieurs compositions d'équipe contre les paliers du boss quotidien.
   Chaque essai est un vrai combat automatique du moteur. Mesure : % des PV retirés par essai,
   nombre d'essais estimé pour tuer le palier, plus gros coup du boss en % des PV de la cible.
   Usage : node tests/balance.js   (serveur local sur :8765) */
const { chromium } = require('playwright');
const TEAMS = {
  'Équilibrée (communs)': ['zboub', 'popaul', 'kiki', 'zizi'],
  'Tout attaque': ['lavazob', 'mandrin', 'biroutelee', 'comete'],
  'Mur et soins': ['teub', 'chibrator', 'vergette', 'bistouquette'],
  'Légendaires': ['jeanmichel', 'teubinator', 'popol', 'maitrezobi'],
  'Rares': ['braquemart', 'phallussine', 'vergette', 'chibrator'],
};
const TIERS = (process.env.TIERS || '1,3,6,10,15,20,30,45').split(',').map(Number);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 });
  const out = await p.evaluate(async ({ TEAMS, TIERS }) => {
    G.save = () => {}; G.dialog = async () => {}; G.toast = () => {}; G.S.settings.sound = 0; G.S.settings.auto = 1; G.speedMul = 600; G.S.tuto.battle = 1; G.S.tuto.ult = 1;
    const lines = [];
    const gearPool = (type, r) => Object.keys(G.ITEMS).filter(k => G.ITEMS[k].slot === type && G.ITEMS[k].r === r && !G.ITEMS[k].ex);
    for (const T of TIERS) {
      const L = Math.min(80, Math.round(4 + 2.2 * (T - 1)));
      const evo = L > 65 ? 5 : L > 50 ? 4 : L > 35 ? 3 : L > 20 ? 2 : 1;
      const rar = T < 3 ? null : T < 10 ? 'C' : T < 20 ? 'R' : T < 40 ? 'E' : 'L';
      const ilv = Math.min(15, Math.floor(T / 3));
      const row = { T, L, evo, gear: rar || '-', teams: {} };
      for (const [name, sids] of Object.entries(TEAMS)) {
        G.S.coll = {}; G.S.inv = [];
        sids.forEach(s => { G.addCreature(s, { lvl: L, shiny: false }); const e = G.S.coll[s]; e.evo = evo; e.stage = G.stageFromEvo(s, evo); e.asc = Math.min(5, Math.floor(T / 12)); e.items = {};
          if (rar) G.SLOT_ORDER.forEach(pos => { const pool = gearPool(G.slotType(pos), rar); if (!pool.length) return; const iid = G.giveItem(G.pick(pool)); const it = G.S.inv.find(i => i.iid === iid); it.lv = ilv; G.equip(s, iid, pos); }); });
        const pcts = [], hits = [];
        for (let k = 0; k < 2; k++) {
          const st = { tier: T, hpLeft: G.db6MaxHp(T) };
          const boss = G.db6Boss(st); const hp0 = boss.hp;
          const allies = sids.map(s => G.unitFromColl(s, null, G.synergies(sids)));
          const maxHp = Math.max(...allies.map(a => a.maxhp));
          let bigHit = 0; const iv = setInterval(() => { allies.forEach(a => { const lost = (a._last ?? a.maxhp) - a.hp; if (lost > bigHit) bigHit = lost; a._last = a.hp; }); }, 1);
          await G.startBattle({ allies, enemies: [boss], kind: 'boss', biome: 4 });
          clearInterval(iv);
          pcts.push((hp0 - Math.max(0, boss.hp)) / hp0); hits.push(bigHit / maxHp);
        }
        const avg = pcts.reduce((a, x) => a + x, 0) / pcts.length;
        row.teams[name] = { pct: Math.round(avg * 100), tries: avg >= 1 ? 1 : Math.ceil(1 / Math.max(0.01, avg)), hit: Math.round(Math.max(...hits) * 100) };
      }
      lines.push(row);
    }
    return lines;
  }, { TEAMS, TIERS });
  for (const r of out) {
    console.log(`\nPalier ${r.T} — équipe niv ${r.L}, stade ${r.evo}, équipement ${r.gear}`);
    for (const [n, x] of Object.entries(r.teams)) console.log(`  ${n.padEnd(22)} ${String(x.pct).padStart(4)} % par essai · ~${x.tries} essai(s) · plus gros coup subi ${x.hit} % des PV`);
  }
  if (errs.length) console.log('Erreurs :', errs.slice(0, 5));
  await b.close();
})();
