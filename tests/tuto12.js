/* Parcours d'un nouveau joueur : choix du starter puis tutoriel des niveaux 1 à 10, en suivant les indications à l'écran.
   node tests/tuto12.js [dossier captures] */
const { chromium, devices } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/index.html';
const SHOTS = process.argv[2] || '';
let pass = 0, fail = 0;
const ok = (m, c, d = '') => { c ? pass++ : fail++; console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (d ? ' — ' + d : '')); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.waitForSelector('.title-screen', { timeout: 20000 });
  await p.evaluate(() => { localStorage.clear(); G.load(); G._testPace = 1; G.speedMul = 3; G.dialog = async () => {}; void G.intro(); });
  await p.waitForSelector('.start12');
  if (SHOTS) await p.screenshot({ path: SHOTS + '/t01-starter.png' });
  const st = await p.evaluate(() => ({ cards: [...document.querySelectorAll('.s12-card')].map(c => c.dataset.sid), rar: G.STARTERS.map(s => G.SPECIES[s.sid].r), roles: G.STARTERS.map(s => G.SPECIES[s.sid].c), els: G.STARTERS.map(s => G.SPECIES[s.sid].t) }));
  ok('Choix du starter : 3 Zobs communs, rôles et éléments différents', st.cards.length === 3 && st.rar.every(r => r === 'C') && new Set(st.roles).size === 3 && new Set(st.els).size === 3, JSON.stringify(st));
  await p.click('.s12-card[data-sid="popaul"]'); await p.click('#s12Go'); await p.waitForSelector('.modal-wrap');
  await p.click('.modal-wrap button >> nth=1'); await p.waitForTimeout(300);
  ok('On peut changer d\'avis avant de confirmer', await p.evaluate(() => !G.S.starter && !Object.keys(G.S.coll).length));
  await p.click('.s12-card[data-sid="bistouquette"]'); await p.click('#s12Go'); await p.waitForSelector('.modal-wrap'); await p.click('.modal-wrap button >> nth=0');
  await p.waitForSelector('.home3', { timeout: 8000 }); await p.waitForTimeout(800); await p.evaluate(() => { G.speedMul = 3; G.S.settings.speed = 3; });
  const h0 = await p.evaluate(() => ({ coll: Object.keys(G.S.coll), team: G.S.team, tut: G.S.tut12.on, hidden: ['#hChest', '#hTrain', '#hBP', '#hTracks', '#hRank', '[data-nav="hatch"]', '[data-nav="bag"]', '[data-nav="shop"]'].map(s => { const e = document.querySelector('.home3 ' + s); return !e || getComputedStyle(e).visibility === 'hidden'; }), battle: getComputedStyle(document.querySelector('#hBattle')).visibility }));
  ok('Starter choisi : un seul Zob, dans l\'équipe', h0.coll.join() === 'bistouquette' && h0.team.join() === 'bistouquette' && h0.tut, JSON.stringify(h0));
  ok('Niveau 1 : seules les fonctions utiles sont visibles (coffre, entraînement, boss, battle pass, sac... masqués)', h0.hidden.every(Boolean) && h0.battle === 'visible', JSON.stringify(h0.hidden));
  if (SHOTS) await p.screenshot({ path: SHOTS + '/t02-lobby-niv1.png' });

  // suivre les indications jusqu'au niveau 10
  const seen = new Set(), shot = new Set(); let guard = 0;
  while (guard++ < 2600) {
    const s = await p.evaluate(() => ({ coach: G.coachCurrent && G.coachCurrent(), best: G.S.gouffre.best, modal: !!document.querySelector('.modal-wrap'), itl: !!document.querySelector('.itl11'), bat: !!(G.BATTLE && !G.BATTLE.over), scr: ([...document.querySelectorAll('#screen > .screen:not(.leaving)')].pop() || {}).className || '' }));
    if (s.best >= 10 && !s.bat && /home3/.test(s.scr)) break;
    if (guard % 40 === 0) console.log(`  [${guard}] niveau ${s.best} · écran ${s.scr.split(' ').slice(1, 3).join('.')} · indication ${s.coach || '-'} · modale ${s.modal} · combat ${s.bat}` + (s.bat ? ' · ' + await p.evaluate(() => { const B = G.BATTLE; return `tour ${B.turn} attente ${!!B.waiting} pause ${!!B.paused} auto ${G.S.settings.auto} pv ${B.units.map(u => u.side + ':' + Math.round(u.hp)).join(',')} skills ${(document.querySelector('#bskills') || {}).className} tgt ${document.querySelectorAll('.unit.targetable').length}`; }) : ''));
    if (s.coach) {
      seen.add(s.coach);
      if (SHOTS && !shot.has(s.coach)) { shot.add(s.coach); await p.waitForTimeout(250); await p.screenshot({ path: `${SHOTS}/c-${String(shot.size).padStart(2, '0')}-${s.coach}.png` }); }
      const clicked = await p.evaluate(() => { const ok = document.querySelector('.coach12-bub [data-c="ok"]'); if (ok) { ok.click(); return 'ok'; } return null; });
      if (!clicked) await p.evaluate(() => { const e = G.coachEl(); if (e) e.click(); });
      await p.waitForTimeout(350); continue;
    }
    if (s.modal) {
      // résultats de combat, confirmations, récompenses : bouton principal (ou « Étage suivant »)
      if (await p.evaluate(() => !!document.querySelector('.modal-wrap .pcard'))) { await p.waitForTimeout(700); if (await p.evaluate(() => G.coachCurrent && G.coachCurrent())) continue; await p.evaluate(() => document.querySelector('.modal-wrap .pcard').click()); await p.waitForTimeout(400); continue; }
      await p.evaluate(() => { const w = [...document.querySelectorAll('.modal-wrap')].pop(); const bs = [...w.querySelectorAll('button')]; const nx = bs.find(x => /suivant|Génial|Super|OK|Récupérer|Continuer|Ouvrir/i.test(x.textContent)) || bs.find(x => !/Annuler|Retour/i.test(x.textContent)) || bs[0]; if (nx) nx.click(); else w.click(); });
      await p.waitForTimeout(400); continue;
    }
    if (s.bat) {
      // en combat sans indication : jouer une attaque de base ; si rien ne bouge, passer en AUTO comme un joueur
      await p.evaluate(() => { const B = G.BATTLE; B.__seen = (B.__seen || 0) + 1; if (B.__seen > 25 && !G.S.settings.auto) { const a = document.querySelector('#bAuto'); if (a) a.click(); return; } const sk = document.querySelector('#bskills:not(.off) .skill:not(.cd)'); if (sk) sk.click(); const t = document.querySelector('.unit.targetable'); if (t) t.click(); });
      await p.waitForTimeout(300); continue;
    }
    if (s.itl) { await p.click('.itl11 [data-a="go"]').catch(() => {}); continue; }
    // hors indication : continuer le Gouffre
    if (/battle-screen/.test(s.scr)) { await p.waitForTimeout(400); continue; }   // fin de combat en cours : attendre
    // hors indication : laisser finir les animations (invocation...), puis continuer le Gouffre
    if (/hatch3/.test(s.scr)) { await p.waitForTimeout(2500); const still = await p.evaluate(() => !document.querySelector('.modal-wrap') && /hatch3/.test(([...document.querySelectorAll('#screen > .screen:not(.leaving)')].pop() || {}).className)); if (!still) continue; }
    await p.evaluate(() => {
      // un joueur utilise ses clés d'entraînement (XP TRAIN, mêmes gains que le jeu) puis dépense ses Gouttes
      if (G.unlocked('train')) { const L = Math.max(...G.S.team.map(sd => G.S.coll[sd].lvl)); while (G.res('keys') > 0) { G.S.res.keys--; G.addRes({ jus: G.ECO.xpTrain(L, 1) }); } }
      if (G.S.tut12.done.xp) G.S.team.forEach(sd => G.levelWithJus(sd, 99));
    });
    await p.waitForTimeout(700);   // le joueur regarde l'accueil (laisse apparaître les indications)
    if (await p.evaluate(() => G.coachCurrent && G.coachCurrent())) continue;
    await p.evaluate(() => { if (/home3/.test(([...document.querySelectorAll('#screen > .screen:not(.leaving)')].pop() || {}).className)) document.querySelector('#hBattle').click(); else if (document.querySelector('#tGo')) (G.S.tut12.done.auto && document.querySelector('#tAuto') ? document.querySelector('#tAuto') : document.querySelector('#tGo')).click(); else G.home(); });
    await p.waitForTimeout(500);
  }
  await p.evaluate(() => G.home()); await p.waitForTimeout(600);
  const fin = await p.evaluate(() => ({ best: G.S.gouffre.best, coll: Object.keys(G.S.coll).length, team: G.S.team.length, equipped: G.S.inv.some(i => G.itemOwner(i.iid)), tut: G.S.tut12.on, done: Object.keys(G.S.tut12.done), lvl: Math.max(...Object.values(G.S.coll).map(e => e.lvl)) }));
  console.log('  étapes vues :', [...seen].join(', '));
  ok('Le tutoriel mène jusqu\'au niveau 10', fin.best >= 10, JSON.stringify(fin));
  for (const id of ['fight', 'team', 'aim', 'chest', 'pets', 'xp', 'hatch', 'summon', 'team2', 'bag', 'item', 'equip', 'train', 'quests', 'boss']) ok(`Indication « ${id} » montrée au bon moment`, seen.has(id) || fin.done.includes(id));
  ok('Nouveau Zob obtenu et ajouté à l\'équipe, objet équipé', fin.coll >= 2 && fin.team >= 2 && fin.equipped, JSON.stringify(fin));
  ok('Après le niveau 10 : tutoriel terminé, tout est débloqué', !fin.tut && await p.evaluate(() => ['#hChest', '#hTrain', '#hBP', '#hTracks'].every(s => { const e = document.querySelector('.home3 ' + s); return e && getComputedStyle(e).visibility !== 'hidden'; })));
  if (SHOTS) await p.screenshot({ path: SHOTS + '/t99-lobby-niv10.png' });
  // reprise : la progression du tutoriel est sauvegardée
  await p.evaluate(() => G.save(true)); await p.reload(); await p.waitForSelector('.title-screen');
  const rl = await p.evaluate(() => ({ starter: G.S.starter, tut: G.S.tut12 && G.S.tut12.on, done: Object.keys((G.S.tut12 || {}).done || {}).length }));
  ok('Après rechargement : progression et tutoriel conservés (pas de recommencement)', rl.starter && !rl.tut && rl.done >= 10, JSON.stringify(rl));
  ok('Aucune erreur JavaScript', !errs.length, errs.slice(0, 3).join(' | '));
  console.log(`\n${pass}/${pass + fail} réussis`);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
