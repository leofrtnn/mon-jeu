/* Équilibrage V8 : puissance de chaque Zob (avec son kit) et des compositions, par vrais combats automatiques.
   - Score individuel : le Zob + 3 coéquipiers fixes contre des étages du Gouffre de difficulté croissante.
   - Compositions : équipes à synergie (brûlure, affaiblissements, dégâts sur la durée, tank + soin...).
   Usage : node tests/sim8.js   (serveur local :8765) — N=nombre de combats par mesure (défaut 6) */
const { chromium } = require('playwright');
const N = +(process.env.N || 6);
const COMPS = {
  'Brûlure (Dauntless + brûleurs)': ['biroute', 'biroutelee', 'popaul', 'engin'],
  'Affaiblissements (Denial + Rancor)': ['zigoto', 'bigorneau', 'prepuce', 'teub'],
  'Dégâts sur la durée (Bummer)': ['glandalf', 'dardevil', 'astrobite', 'speleo'],
  'Tank + soins': ['jeanmichel', 'zoblunaire', 'popol', 'braquemart'],
  'Vitesse (Down Bad)': ['zeus', 'zizi', 'trique', 'comete'],
  'Communs de départ': ['zboub', 'popaul', 'kiki', 'zizi'],
  'Tout attaque, sans tank ni soin': ['lavazob', 'mandrin', 'comete', 'teubinator'],
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('.title-screen', { timeout: 20000 });
  await p.evaluate((f) => { window.__FLOOR = f; }, +(process.env.FLOOR || 46));
  const out = await p.evaluate(async ({ N, COMPS }) => {
    G.save = () => {}; G.dialog = async () => {}; G.toast = () => {}; G.S.settings.sound = 0; G.S.settings.auto = 1; G.speedMul = 600; G._testPace = 1; G.S.tuto.battle = 1; G.S.tuto.ult = 1;
    const LVL = 35, FLOOR = +(window.__FLOOR || 46);
    const prep = (s) => { if (!G.S.coll[s]) G.addCreature(s, { lvl: LVL }); const e = G.S.coll[s]; e.lvl = LVL; e.evo = 3; e.items = {}; e.asc = 0; };
    const fight = async (team, floor) => {
      team.forEach(prep);
      const r = await G.sideBattle(team, G.gouffreFoes(floor), { title: 'sim' });
      document.querySelectorAll('.modal-wrap').forEach(m => m.remove());
      const hp = G.BATTLE ? G.BATTLE.units.filter(u => u.side === 'A').reduce((a, u) => a + Math.max(0, u.hp) / u.maxhp, 0) / team.length : 0;
      return { win: r && r.win, hp, turns: G.BATTLE ? G.BATTLE.turn : 0 };
    };
    const rate = async (team, floor) => { let w = 0, hp = 0, t = 0; for (let i = 0; i < N; i++) { const r = await fight(team, floor + (i % 3)); w += r.win ? 1 : 0; hp += r.win ? r.hp : 0; t += r.turns; } return { w: w / N, hp: hp / N, t: t / N }; };
    const fill = ['zboub', 'kiki', 'quequette'];
    const solo = [];
    for (const sid of Object.keys(G.KITS)) {
      if (!G.SPECIES[sid]) continue;
      const mates = fill.filter(x => x !== sid).slice(0, 2).concat(['paf']).filter(x => x !== sid);
      const r = await rate([sid, ...mates].slice(0, 4), FLOOR);
      solo.push({ sid, r: G.SPECIES[sid].r, c: G.SPECIES[sid].c, ref: G.SPECIES[sid].ref, score: Math.round((r.w * 70 + r.hp * 30)), w: r.w, t: Math.round(r.t) });
    }
    const comps = [];
    for (const [n, t] of Object.entries(COMPS)) { const r = await rate(t, FLOOR + 8); comps.push({ n, w: r.w, hp: Math.round(r.hp * 100), t: Math.round(r.t) }); }
    return { solo, comps };
  }, { N, COMPS });
  out.solo.sort((a, b) => b.score - a.score);
  console.log(`Score individuel (70 % victoire + 30 % PV restants), étage ${process.env.FLOOR || 46}, niveau 35 :`);
  out.solo.forEach(x => console.log(`${String(x.score).padStart(3)}  ${x.sid.padEnd(14)} ${x.r} ${x.c.padEnd(9)} ${(x.ref || '').padEnd(22)} victoires ${Math.round(x.w * 100)}%  ${x.t} tours`));
  console.log(`\nCompositions (étage ${+(process.env.FLOOR || 46) + 8}) :`);
  out.comps.forEach(x => console.log(`${Math.round(x.w * 100).toString().padStart(3)}% victoires · ${String(x.hp).padStart(3)}% PV restants · ${x.t} tours · ${x.n}`));
  console.log('\nErreurs JS :', errs.length ? [...new Set(errs)].slice(0, 5) : 'aucune');
  await b.close();
})();
