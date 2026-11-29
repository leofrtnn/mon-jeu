/* =========================================================
   SLIPLAND V10 — Comptes et classement en ligne (Supabase : Auth + Postgres + fonctions serveur)
   - Compte obligatoire pour jouer : création, connexion, déconnexion, session renouvelée automatiquement
   - Progression sauvegardée sur le serveur (retrouvée depuis un autre appareil)
   - Classement réel : lu depuis le serveur ; l'étage est validé côté serveur (plausibilité, bornes)
   Côté client : seulement l'URL du projet et la clé publique « anon » (prévue pour être publique ;
   la sécurité repose sur les règles RLS et les fonctions serveur). Aucun secret ici.
   ========================================================= */
(function (G) {
  'use strict';
  const CFG = window.SLIPLAND_ONLINE || {};
  const SKEY = 'slipland_session_v1';
  const esc = (s) => G.esc(s);
  const configured = () => !!(CFG.url && CFG.anon);
  let session = null;
  try { session = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { session = null; }
  const store = () => { try { if (session) localStorage.setItem(SKEY, JSON.stringify(session)); else localStorage.removeItem(SKEY); } catch (e) { } };

  async function http(path, opt = {}, auth = true) {
    const headers = Object.assign({ apikey: CFG.anon, 'Content-Type': 'application/json' }, opt.headers || {});
    if (auth && session) headers.Authorization = 'Bearer ' + session.access_token;
    const r = await fetch(CFG.url + path, Object.assign({}, opt, { headers }));
    const txt = await r.text(); let body = null; try { body = txt ? JSON.parse(txt) : null; } catch (e) { body = txt; }
    if (!r.ok) { const msg = (body && (body.msg || body.message || body.error_description || body.error)) || ('HTTP ' + r.status); const err = new Error(msg); err.status = r.status; err.body = body; throw err; }
    return body;
  }
  function setSession(s) {
    if (!s || !s.access_token) { session = null; store(); return; }
    session = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600), user: { id: s.user.id, email: s.user.email, pseudo: (s.user.user_metadata || {}).pseudo } };
    store();
  }
  async function fresh() {
    if (!session) return false;
    if (session.expires_at - Date.now() / 1000 > 90) return true;
    try { setSession(await http('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: session.refresh_token }) }, false)); return true; }
    catch (e) { if (e.status === 400 || e.status === 401) { session = null; store(); } return false; }
  }
  const rpc = async (fn, args = {}) => { if (!(await fresh())) throw new Error('NON_CONNECTE'); return http('/rest/v1/rpc/' + fn, { method: 'POST', body: JSON.stringify(args) }); };
  const FR = (m) => {
    m = String(m || '');
    if (/PSEUDO_PRIS/.test(m)) return 'Ce pseudo est déjà pris.';
    if (/PSEUDO_INVALIDE/.test(m)) return 'Pseudo : 3 à 16 caractères (lettres, chiffres, - et _).';
    if (/Invalid login credentials/i.test(m)) return 'E-mail ou mot de passe incorrect.';
    if (/already registered|already been registered/i.test(m)) return 'Un compte existe déjà avec cet e-mail.';
    if (/Password should be at least/i.test(m)) return 'Mot de passe trop court (8 caractères minimum).';
    if (/valid email|invalid email|Unable to validate email/i.test(m)) return 'Adresse e-mail invalide.';
    if (/Email not confirmed/i.test(m)) return 'Confirme ton adresse e-mail avant de te connecter.';
    if (/rate limit|too many/i.test(m)) return 'Trop de tentatives, réessaie dans un moment.';
    if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Pas de connexion au serveur. Vérifie ton réseau.';
    if (/Database error saving new user/i.test(m)) return 'Ce pseudo est déjà pris ou invalide.';
    return m;
  };

  G.online = {
    configured, get session() { return session; }, FR,
    user: () => session && session.user,
    async signUp(pseudo, email, password) {
      if (!/^[A-Za-z0-9_-]{3,16}$/.test(pseudo)) throw new Error('PSEUDO_INVALIDE');
      const free = await http('/rest/v1/rpc/pseudo_free', { method: 'POST', body: JSON.stringify({ p: pseudo }) }, false);
      if (!free) throw new Error('PSEUDO_PRIS');
      const r = await http('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email, password, data: { pseudo } }) }, false);
      if (r && r.access_token) setSession(r); else if (r && r.session) setSession(r.session);
      if (!session) throw new Error('Email not confirmed');
      return session.user;
    },
    async signIn(email, password) { setSession(await http('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) }, false)); return session.user; },
    async signOut() { try { if (session) await http('/auth/v1/logout', { method: 'POST' }); } catch (e) { } session = null; store(); },
    async ready() { return configured() && !!session && (await fresh() || !!session); },
    getSave: () => rpc('get_save'),
    leaderboard: (n = 100) => rpc('get_leaderboard', { p_limit: n }),
    myRank: () => rpc('my_rank'),
    async push(force) {
      if (!configured() || !session || !G.S) return null;
      const data = JSON.parse(JSON.stringify(G.S)); delete data.__cloud;
      const r = await rpc('save_progress', { p_data: data, p_version: (G.S.cloudVersion || 0) });
      if (r && r.ok) { G.S.cloudVersion = r.version; G.S.cloudBest = r.best_floor; G.S.account = session.user.id; G._saveLocalOnly = true; try { G.save(true); } finally { G._saveLocalOnly = false; } }
      return r;
    },
  };

  /* ---------- synchronisation : chaque sauvegarde locale part aussi sur le serveur (regroupée) ---------- */
  let pushT = null, pushing = false;
  G.cloudSync = function (delay = 6000) {
    if (!configured() || !session) return;
    clearTimeout(pushT);
    pushT = setTimeout(async () => {
      if (pushing) return G.cloudSync(2000); pushing = true;
      try {
        const r = await G.online.push();
        if (r && r.conflict) await G.resolveConflict();
        G.cloudStatus = 'ok';
      } catch (e) { G.cloudStatus = 'off'; }
      pushing = false;
    }, delay);
  };
  const _save = G.save;
  G.save = function (force) { const r = _save.apply(this, arguments); if (!G._saveLocalOnly) G.cloudSync(); return r; };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && session) G.cloudSync(0); });
  const _win = G.gouffreWin; if (_win) G.gouffreWin = function () { const r = _win.apply(this, arguments); G.cloudSync(800); return r; };

  // charger la partie du compte (nouvel appareil, autre joueur, conflit)
  G.applyCloud = function (cloud) {
    if (!cloud || !cloud.data) return false;
    const d = cloud.data; d.cloudVersion = cloud.version; d.account = session.user.id;
    localStorage.setItem('chibrequest_save_v1', JSON.stringify(d)); G.load(); return true;
  };
  G.resolveConflict = async function () {
    const c = await G.online.getSave();
    const i = await G.choose('Autre appareil', `<p class="center">Une progression plus récente existe sur ton compte (étage ${c.best_floor}).</p>`, ['Charger la progression du compte', 'Garder cette partie']);
    if (i === 0) { G.applyCloud(c); G.home(); } else { G.S.cloudVersion = c.version; G.cloudSync(0); }
  };
  // après connexion : la sauvegarde du compte prime ; un compte vide reçoit la partie locale
  G.afterLogin = async function (isNew) {
    const c = await G.online.getSave();
    const localOther = G.S.account && G.S.account !== session.user.id;
    if (c && c.data) { G.applyCloud(c); return 'cloud'; }
    if (localOther) { localStorage.removeItem('chibrequest_save_v1'); G.load(); }
    G.S.account = session.user.id; G.S.name = session.user.pseudo || G.S.name; G.S.cloudVersion = 0;
    await G.online.push(true);
    return isNew ? 'new' : 'import';
  };

  /* ---------- écran de compte (obligatoire) ---------- */
  G.authScreen = function (done, mode = 'signup') {
    const el = G.page('auth10', `<div class="au-box"><div class="au-logo">SLIPLAND<small>Compte obligatoire pour jouer</small></div>
      ${!configured() ? `<p class="au-err">Le service en ligne n'est pas encore configuré sur cette version du jeu.</p>` : `
      <div class="au-tabs"><button data-m="signup" class="${mode === 'signup' ? 'on' : ''}">CRÉER UN COMPTE</button><button data-m="login" class="${mode === 'login' ? 'on' : ''}">SE CONNECTER</button></div>
      <form id="auF" autocomplete="on">
        ${mode === 'signup' ? '<label>Pseudo<input id="auP" maxlength="16" autocomplete="nickname" placeholder="3 à 16 caractères" required></label>' : ''}
        <label>E-mail<input id="auE" type="email" autocomplete="email" required></label>
        <label>Mot de passe<input id="auW" type="password" minlength="8" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}" placeholder="8 caractères minimum" required></label>
        <p class="au-err" id="auErr"></p>
        <button class="v3btn ${mode === 'signup' ? 'red' : 'blue'} big" id="auGo" type="submit">${mode === 'signup' ? 'CRÉER MON COMPTE' : 'SE CONNECTER'}</button>
      </form>`}</div>`, null);
    G.$$('[data-m]', el).forEach(b => b.onclick = () => G.authScreen(done, b.dataset.m));
    const f = G.$('#auF', el); if (!f) return;
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const btn = G.$('#auGo', el), err = G.$('#auErr', el); btn.disabled = true; err.textContent = ''; btn.classList.add('wait');
      try {
        if (mode === 'signup') await G.online.signUp(G.$('#auP', el).value.trim(), G.$('#auE', el).value.trim(), G.$('#auW', el).value);
        else await G.online.signIn(G.$('#auE', el).value.trim(), G.$('#auW', el).value);
        const how = await G.afterLogin(mode === 'signup');
        G.toast(how === 'cloud' ? 'Progression du compte chargée' : 'Compte prêt : ta progression est sauvegardée en ligne', 'gold');
        done && done();
      } catch (e) { err.textContent = FR(e.message); btn.disabled = false; btn.classList.remove('wait'); }
    };
  };

  /* ---------- écran titre : JOUER exige un compte ---------- */
  const _title = G.title;
  G.title = function () {
    _title();
    const play = G.$('#tsPlay'); if (!play) return;
    const go = () => { G.sfx('win'); if (!G.S.starter) G.intro(); else G.hub(); };
    play.onclick = async () => {
      if (session && configured()) { go(); G.cloudSync(0); return; }
      G.authScreen(() => go());
    };
    const box = play.parentElement;
    if (session && configured()) box.insertAdjacentHTML('beforeend', `<p class="ts-acc">Connecté : <b>${esc(session.user.pseudo || session.user.email)}</b> · <button id="tsOut">Se déconnecter</button></p>`);
    const out = G.$('#tsOut'); if (out) out.onclick = async () => { await G.online.signOut(); G.title(); };
  };

  /* ---------- classement réel ---------- */
  G.leaderScreen = function () {
    const el = G.page('lb10', `<button class="tm-back abs" data-close>‹</button><div class="v3head"><h1>CLASSEMENT</h1></div>
      <div class="lb10-me" id="lbMe"></div><div class="v3scroll"><div class="lb10-list" id="lbList"><div class="lb10-load"><i></i><p>Chargement du classement...</p></div></div><div style="height:90px"></div></div>`, null);
    const back = G.$('[data-close]', el); back.onclick = () => { G.sfx('click'); G.home(); };
    const fail = (m) => { const l = G.$('#lbList'); if (l) l.innerHTML = `<div class="lb10-err"><b>Classement indisponible</b><p>${esc(m)}</p><button class="v3btn blue" id="lbRetry">RÉESSAYER</button></div>`; const r = G.$('#lbRetry'); if (r) r.onclick = () => G.leaderScreen(); };
    if (!configured()) return fail('Le service en ligne n\'est pas configuré.');
    if (!session) return fail('Connecte-toi pour voir le classement.');
    G.cloudSync(0);
    Promise.all([G.online.leaderboard(100), G.online.myRank()]).then(([rows, me]) => {
      const l = G.$('#lbList'), m = G.$('#lbMe'); if (!l) return;
      if (m) m.innerHTML = me && me.rank ? `<span>TON RANG</span><b>#${me.rank}</b><em>${esc(me.pseudo)} · étage ${G.floorFmt ? G.floorFmt(me.best_floor) : me.best_floor}</em><small>${me.total} joueur${me.total > 1 ? 's' : ''} classé${me.total > 1 ? 's' : ''}</small>` : `<span>TON RANG</span><b>—</b><em>Franchis un étage pour entrer au classement</em>`;
      if (!rows || !rows.length) { l.innerHTML = '<div class="lb10-err"><b>Aucun joueur classé pour l\'instant</b><p>Sois le premier à franchir un étage !</p></div>'; return; }
      l.innerHTML = rows.map(r => `<div class="lb10-r ${r.me ? 'me' : ''} ${r.rank <= 3 ? 'top' + r.rank : ''}"><em>${r.rank}</em><b>${esc(r.pseudo)}</b><span>${G.icon('flag')} ${G.floorFmt ? G.floorFmt(r.best_floor) : r.best_floor}</span></div>`).join('');
    }).catch(e => fail(FR(e.message)));
  };
  G.rankScreen = G.leaderScreen;

  /* ---------- réglages : compte ---------- */
  const _set = G.settings3;
  if (_set) G.settings3 = function () {
    _set();
    const host = document.querySelector('.vol9'); if (!host) return;
    host.insertAdjacentHTML('beforebegin', `<div class="vol9 acc10"><h3>${G.icon('person')} COMPTE</h3>${session ? `<p><b>${esc(session.user.pseudo || '')}</b> · ${esc(session.user.email || '')}</p><p class="small">Progression sauvegardée en ligne${G.S.cloudBest !== undefined ? ` · étage validé ${G.S.cloudBest}` : ''}</p><button class="v3btn dark" id="acOut">SE DÉCONNECTER</button>` : '<p>Non connecté</p>'}</div>`);
    const o = document.getElementById('acOut'); if (o) o.onclick = async () => { await G.online.signOut(); G.title(); };
  };
})(window.G);
