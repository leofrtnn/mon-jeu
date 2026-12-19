// Mesure isolée de la section chronométrée du test « sélections … » (tests/life.test.js) : même préparation,
// même appel runSummerTournaments(s, 2030), seuil du test 3000 ms. Ne modifie ni le jeu ni le test.
// Usage : node horloge.mjs <répétitions>
import os from 'node:os';
const R = '/home/user/mon-jeu/js/';
const { newGame, startCareer } = await import(R + 'game/season.js');
const { loadRealData } = await import(R + 'data/realWorld.js');
const { runSummerTournaments } = await import(R + 'game/international.js');
const N = +(process.argv[2] || 10), real = await loadRealData();
for (let i = 0; i < N; i++) {
  const a = Date.now(), s = newGame(21, { real }); startCareer(s, s.clubs[0].id); const b = Date.now();
  const t0 = Date.now(); const [wc] = runSummerTournaments(s, 2030); const ms = Date.now() - t0;
  console.log(JSON.stringify({ i, ms, seuil: 3000, ok: ms < 3000, prepMs: b - a, size: wc.size, load1: +os.loadavg()[0].toFixed(2) }));
}
