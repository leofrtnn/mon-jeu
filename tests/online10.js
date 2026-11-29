/* Test de bout en bout du mode en ligne avec le VRAI backend (Supabase).
   Crée deux comptes de test (adresse marquée « slipland-test- ») ; ils doivent être supprimés après le test
   (tools/cleanup_test_accounts.sql) pour ne laisser aucun faux joueur dans le classement.
   node tests/online10.js */
const { chromium, devices } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/index.html';
const stamp = Date.now().toString(36);
const A = { pseudo: 'T' + stamp.slice(-8), email: `slipland-test-${stamp}@example.com`, pw: 'Mdp-test-' + stamp };
const B = { pseudo: 'U' + stamp.slice(-8), email: `slipland-test-${stamp}b@example.com`, pw: 'Mdp-test-' + stamp + 'b' };
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  OK  ', m); } else { fail++; console.log('  FAIL', m); } };

async function device(b, name) {
  const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(URL); await p.waitForSelector('.title-screen', { timeout: 20000 });
  await p.evaluate(() => { G.dialog = async () => {}; G.dailyShownThisSession = true; G._testPace = 1; });
  p.label = name; return { ctx, p };
}
const until = (p, fn, t = 15000) => p.waitForFunction(fn, null, { timeout: t });

(async () => {
  const b = await chromium.launch();
  /* ---------- appareil 1 : inscription ---------- */
  const d1 = await device(b, 'tel1'); const p = d1.p;
  await p.click('#tsPlay', { force: true }); await p.waitForSelector('.auth10 #auF');
  ok(await p.$('.auth10 #auP'), 'JOUER sans compte ouvre la création de compte');
  await p.fill('#auP', 'a'); await p.fill('#auE', A.email); await p.fill('#auW', A.pw); await p.click('#auGo');
  await until(p, () => document.querySelector('#auErr').textContent.length > 0);
  ok(/Pseudo/.test(await p.textContent('#auErr')), 'pseudo invalide refusé : ' + await p.textContent('#auErr'));
  await p.fill('#auP', A.pseudo); await p.click('#auGo');
  await until(p, () => G.S.account && G.online.session && G.S.cloudVersion > 0);
  ok(true, 'compte créé et connecté (' + A.pseudo + ')');
  const stored = await p.evaluate(() => localStorage.getItem('slipland_session_v1'));
  ok(stored && !stored.includes('Mdp-test'), 'le mot de passe n\'est stocké nulle part côté client');

  // progression : un Zob et l'étage 12
  await p.evaluate(() => { document.querySelectorAll('.modal-wrap').forEach(m => m.remove()); if (!G.S.coll.zboub) G.addCreature('zboub'); G.S.coll.zboub.lvl = 14; G.S.starter = G.S.starter || 'zboub'; G.S.team = ['zboub']; G.S.gouffre.best = 8; G.S.goutteTest = 777; G.save(); G.cloudSync(0); });
  await until(p, () => G.S.cloudBest === 8);
  ok(true, 'sauvegarde envoyée, étage 8 validé par le serveur');

  // classement depuis le serveur
  await p.evaluate(() => G.leaderScreen()); await until(p, () => !document.querySelector('.lb10-load'));
  const rows = await p.$$eval('.lb10-list .lb10-r', r => r.map(x => x.textContent));
  ok(rows.length >= 1, 'classement chargé (' + rows.length + ' joueur(s))');
  ok(await p.$eval('.lb10-list', (l, ps) => l.textContent.includes(ps), A.pseudo), 'le joueur apparaît dans le classement');
  ok(await p.$eval('#lbMe', (l) => /\d/.test(l.textContent)), 'rang du joueur affiché : ' + (await p.textContent('#lbMe')).trim().replace(/\s+/g, ' '));

  // triche : étage modifié dans le navigateur
  await p.evaluate(() => { G.S.gouffre.best = 9000; return G.online.push(); });
  const cb = await p.evaluate(() => G.S.cloudBest);
  ok(cb < 100, 'étage 9000 trafiqué refusé par le serveur (validé : ' + cb + ')');
  const direct = await p.evaluate(async () => { const c = window.SLIPLAND_ONLINE; const r = await fetch(c.url + '/rest/v1/profiles?user_id=eq.' + G.online.session.user.id, { method: 'PATCH', headers: { apikey: c.anon, Authorization: 'Bearer ' + G.online.session.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify({ best_floor: 9999 }) }); return r.status; });
  ok(direct === 401 || direct === 403, 'écriture directe du score interdite (HTTP ' + direct + ')');
  await p.evaluate(() => { G.S.gouffre.best = 8; return G.online.push(); });

  /* ---------- appareil 2 : connexion, progression retrouvée ---------- */
  const d2 = await device(b, 'tel2'); const q = d2.p;
  ok(await q.evaluate(() => !G.S.coll.zboub), 'appareil 2 : aucune partie locale au départ');
  await q.click('#tsPlay', { force: true }); await q.waitForSelector('.auth10'); await q.click('[data-m="login"]');
  await q.fill('#auE', A.email); await q.fill('#auW', 'mauvais-mdp'); await q.click('#auGo');
  await until(q, () => document.querySelector('#auErr').textContent.length > 0);
  ok(/incorrect/.test(await q.textContent('#auErr')), 'mauvais mot de passe refusé');
  await q.fill('#auW', A.pw); await q.click('#auGo');
  await until(q, () => G.online.session && G.S.account === G.online.session.user.id && G.S.cloudVersion > 0);
  const got = await q.evaluate(() => ({ z: !!G.S.coll.zboub, lvl: G.S.coll.zboub && G.S.coll.zboub.lvl, best: G.S.gouffre.best, t: G.S.goutteTest }));
  ok(got.z && got.lvl === 14 && got.t === 777, 'appareil 2 : progression du compte retrouvée (Zob niv ' + got.lvl + ')');

  // appareil 2 progresse ; appareil 1 (ancienne version) détecte le conflit
  await q.evaluate(() => { G.S.gouffre.best = 15; G.S.goutteTest = 888; return G.online.push(); });
  ok(await q.evaluate(() => G.S.cloudBest >= 15 && G.S.cloudVersion > 1), 'appareil 2 : progression sauvegardée (étage validé ' + await q.evaluate(() => G.S.cloudBest) + ')');
  await p.evaluate(() => { G.S.goutteTest = 1; G.cloudSync(0); });
  await p.waitForSelector('.modal-wrap', { timeout: 15000 });
  ok(/plus récente/.test(await p.textContent('.modal-wrap')), 'appareil 1 : conflit détecté, choix proposé');
  await p.click('.modal-wrap button >> nth=0');
  await until(p, () => G.S.goutteTest === 888);
  ok(true, 'appareil 1 : progression la plus récente chargée');

  /* ---------- déconnexion / reconnexion ---------- */
  await p.evaluate(() => G.title()); await p.click('#tsOut'); await until(p, () => !G.online.session);
  ok(await p.evaluate(() => !localStorage.getItem('slipland_session_v1')), 'déconnexion : session effacée');
  await p.click('#tsPlay', { force: true }); ok(!!(await p.waitForSelector('.auth10')), 'déconnecté : JOUER redemande un compte');

  /* ---------- second joueur sur l'appareil 1 : ne récupère pas la partie du premier ---------- */
  await p.fill('#auP', B.pseudo); await p.fill('#auE', B.email); await p.fill('#auW', B.pw); await p.click('#auGo');
  await until(p, () => G.online.session && G.S.account === G.online.session.user.id && G.S.cloudVersion > 0);
  ok(await p.evaluate(() => G.S.goutteTest === undefined && !G.S.gouffre.best), 'autre compte : partie neuve, pas celle du premier joueur');
  await p.evaluate(() => G.leaderScreen()); await until(p, () => !document.querySelector('.lb10-load'));
  const lb = await p.textContent('.lb10-list');
  ok(lb.includes(A.pseudo) && !lb.includes(B.pseudo), 'classement : seuls les joueurs ayant un étage > 0 apparaissent' + (lb.includes(A.pseudo) ? '' : ' [' + lb.slice(0, 120) + ']'));

  // pseudo déjà pris
  await p.evaluate(() => G.online.signOut()); await p.evaluate(() => G.authScreen(() => {}));
  await p.fill('#auP', A.pseudo.toLowerCase()); await p.fill('#auE', 'slipland-test-x' + A.email); await p.fill('#auW', A.pw); await p.click('#auGo');
  await until(p, () => document.querySelector('#auErr').textContent.length > 0);
  ok(/déjà pris/.test(await p.textContent('#auErr')), 'pseudo déjà pris refusé (insensible à la casse)');

  // service indisponible : message clair
  await q.route('**/rest/v1/rpc/get_leaderboard', r => r.abort());
  await q.evaluate(() => G.leaderScreen()); await q.waitForSelector('.lb10-err', { timeout: 15000 });
  ok(/indisponible/i.test(await q.textContent('.lb10-err')), 'serveur injoignable : message « Classement indisponible » + réessayer');

  ok(!p.errs.length && !q.errs.length, 'aucune erreur JS (' + [...p.errs, ...q.errs].slice(0, 3).join(' | ') + ')');
  console.log(`\nRÉSULTAT : ${pass} OK, ${fail} échec(s)`); console.log('comptes de test :', A.email, B.email);
  await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
