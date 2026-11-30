/* =========================================================
   SLIPLAND V8 — Navigation directe, indicateurs d'actions réelles
   ========================================================= */
(function (G) {
  'use strict';

  /* ---------- une amélioration est-elle vraiment possible ? ---------- */
  G.canUpgrade = function (sid) {
    const e = G.S.coll[sid]; if (!e) return false;
    const cap = G.lvlCap(e);
    const lvl = e.lvl < cap && G.res('jus') >= G.xpNeed(e.lvl) - (e.xp || 0);
    const ec = G.evoCheck(sid), ac = G.ascCheck(sid);
    return !!(lvl || (ec && ec.ok) || (ac && ac.ok));
  };

  /* ---------- accueil : le bouton rouge mène directement à l'équipe ---------- */
  const _home = G.home;
  G.home = function () {
    _home();
    const el = G.$cur('.home3'); if (!el) return;
    const red = G.$('#hBattle', el);
    if (red) red.onclick = () => { G.sfx('click'); G.gouffreFight(G.home); };
    // le titre de la zone ouvre les infos de l'étage et les paliers
    const z = G.$('.h3-zone', el);
    if (z) {
      z.classList.add('tap'); z.onclick = () => { G.sfx('click'); G.gouffreScreen(); };
      if (G.gouffreMilestones().some(x => x.ok && !x.claimed)) z.insertAdjacentHTML('beforeend', '<i class="bang">!</i>');
    }
    // pastille sur ENTRAÎNEMENT seulement s'il reste des clés
    const tr = G.$('#hTrain', el); if (tr && G.res('keys') > 0 && !tr.querySelector('.bang')) tr.insertAdjacentHTML('beforeend', '<i class="bang">!</i>');
  };
  G.hub = G.home;

  /* ---------- collection : pastille seulement si une amélioration est faisable ---------- */
  const _pc = G.petCard;
  G.petCard = function (sid, opt) {
    let h = _pc(sid, opt);
    h = h.replace('<i class="bang">!</i>', '');
    if (G.canUpgrade(sid)) h = h.replace('<div class="pc-bot">', '<i class="bang">!</i><div class="pc-bot">');
    return h;
  };

  /* ================== ILLUSTRATIONS DES RESSOURCES (originales) ================== */
  const S = (inner, id) => `<svg class="art" viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
  let AID = 0;
  G.ART = {
    jus: () => { const u = 'aj' + (++AID); return S(`<defs><radialGradient id="${u}l" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffb3f0"/><stop offset=".6" stop-color="#ff4fc8"/><stop offset="1" stop-color="#c41d93"/></radialGradient><linearGradient id="${u}g" x1="0" x2="1"><stop offset="0" stop-color="#e9fbff"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#bfe6ee"/></linearGradient></defs>
      <ellipse cx="32" cy="58" rx="16" ry="3.5" fill="rgba(0,0,0,.25)"/>
      <path d="M24 10h16v6c0 2 1 3 3 4 7 4 11 11 11 19 0 11-9.8 19-22 19S10 50 10 39c0-8 4-15 11-19 2-1 3-2 3-4z" fill="url(#${u}g)" stroke="#5d3a6e" stroke-width="2.2"/>
      <path d="M12.5 37c4 3 10 4 19.5 4s16-1 19.5-4c.6 1 .5 2 .5 3 0 9.5-8.6 16.5-20 16.5S12 49.5 12 40c0-1 0-2 .5-3z" fill="url(#${u}l)"/>
      <rect x="22" y="5" width="20" height="7" rx="3" fill="#e2b77a" stroke="#7a5230" stroke-width="2"/>
      <text x="32" y="51" text-anchor="middle" font-family="Lilita One, sans-serif" font-size="13" fill="#fff" stroke="#a3157a" stroke-width=".8">XP</text>
      <path d="M17 26c2-3 5-5 8-6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".9"/>
      <circle cx="47" cy="12" r="3" fill="#ff7fd8"/><circle cx="52" cy="20" r="2" fill="#ffb3ee"/><circle cx="14" cy="16" r="2.2" fill="#ff7fd8"/>`); },
    ore: () => { const u = 'ao' + (++AID); return S(`<defs><radialGradient id="${u}a" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffd98a"/><stop offset=".6" stop-color="#d68a3a"/><stop offset="1" stop-color="#8a4a18"/></radialGradient></defs>
      <ellipse cx="32" cy="58" rx="20" ry="4" fill="rgba(0,0,0,.22)"/>
      <path d="M10 50c-3-8 2-12 7-15-4-6 0-13 7-13 0-7 7-11 13-8 4-6 13-4 14 2 7 1 10 8 6 13 6 3 7 10 2 13 3 5 1 11-4 12-3 5-9 6-13 3-5 4-11 3-14-1-6 2-12-1-14-6z" fill="url(#${u}a)" stroke="#6a3010" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M18 42c4-3 3-7 7-8s7 3 10 0 2-7 7-8M21 50c3-2 7-1 10-4s7-2 10-4 4-5 7-4M24 27c2-3 5-4 8-3" fill="none" stroke="#6a3010" stroke-width="2" stroke-linecap="round"/>
      <path d="M26 22c2-3 5-4 8-3M44 16c2-3 6-3 8 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
      <path d="M46 10c3-4 8-3 9 1M14 30c-4-1-6 2-5 5" fill="none" stroke="#8a4a18" stroke-width="2" stroke-linecap="round"/>`); },
    cristal: () => { const u = 'ac' + (++AID); return S(`<defs><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3c8ff"/><stop offset=".45" stop-color="#9c6bff"/><stop offset="1" stop-color="#4b2aa8"/></linearGradient></defs>
      <ellipse cx="32" cy="58" rx="15" ry="3.5" fill="rgba(0,0,0,.25)"/>
      <path d="M32 4l16 16-6 32-10 4-10-4-6-32z" fill="url(#${u}a)" stroke="#2c1868" stroke-width="2.2"/>
      <path d="M16 20h32M32 4v52M22 52l10-32 10 32" stroke="#2c1868" stroke-width="1.3" fill="none" opacity=".55"/>
      <path d="M26 31c2-3 4-4 6-4s4 1 6 4c-2 3-4 4-6 4s-4-1-6-4z" fill="#fff" opacity=".9"/><circle cx="32" cy="31" r="2.2" fill="#4b2aa8"/>
      <path d="M22 12l6-5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`); },
    eclat: () => { const u = 'aw' + (++AID); return S(`<defs><radialGradient id="${u}a" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff6c2"/><stop offset=".5" stop-color="#ffcc3f"/><stop offset="1" stop-color="#e58a12"/></radialGradient></defs>
      <path d="M4 50c9-3 15-6 22-13M8 58c8-4 14-8 20-15M15 61c6-4 10-8 15-14" stroke="#ffd46a" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>
      <path d="M40 4l6.5 13.5 14.5 2-10.5 10 2.5 14.5-13-7-13 7 2.5-14.5-10.5-10 14.5-2z" fill="url(#${u}a)" stroke="#9a5a0a" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M34 22l4-6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`); },
    gems: () => { const u = 'ag' + (++AID); return S(`<defs><linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd0ff"/><stop offset=".5" stop-color="#e05cff"/><stop offset="1" stop-color="#8a2cc9"/></linearGradient></defs>
      <ellipse cx="32" cy="57" rx="16" ry="3.5" fill="rgba(0,0,0,.25)"/>
      <path d="M16 12h32l12 14-28 30L4 26z" fill="url(#${u}a)" stroke="#55107a" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M4 26h56M16 12l8 14 8-14 8 14 8-14M24 26l8 30 8-30" stroke="#55107a" stroke-width="1.4" fill="none" opacity=".6"/>
      <path d="M12 20l5-5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M50 40l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5z" fill="#fff"/>`); },
    keys: () => S(`<ellipse cx="32" cy="57" rx="16" ry="3.5" fill="rgba(0,0,0,.25)"/>
      <circle cx="22" cy="22" r="13" fill="#c9d3e6" stroke="#3a4560" stroke-width="2.4"/><circle cx="22" cy="22" r="6" fill="#2fd3ff" stroke="#164a7a" stroke-width="2"/>
      <path d="M31 31l22 22M42 42l-5 5M48 48l-4 4" stroke="#3a4560" stroke-width="7" stroke-linecap="round"/><path d="M31 31l22 22M42 42l-5 5M48 48l-4 4" stroke="#c9d3e6" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M14 16c2-3 5-4 8-4" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"/>`),
    frag: () => S(`<ellipse cx="32" cy="57" rx="14" ry="3" fill="rgba(0,0,0,.25)"/>
      <path d="M18 22l14-12 16 10-4 20-14 12-14-8z" fill="#ffc6d3" stroke="#7a2847" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M24 14l8 14 12-6M32 28l-2 24" stroke="#7a2847" stroke-width="1.3" opacity=".6" fill="none"/>
      <path d="M22 22l6-5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`),
    chest: (open) => { const u = 'ah' + (++AID); return S(`<defs><linearGradient id="${u}w" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#c97a3a"/><stop offset="1" stop-color="#7a3f18"/></linearGradient><linearGradient id="${u}g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#d98a0c"/></linearGradient></defs>
      <ellipse cx="32" cy="58" rx="24" ry="4" fill="rgba(0,0,0,.28)"/>
      ${open ? `<path d="M14 26L50 26 58 8 22 6z" fill="url(#${u}w)" stroke="#3d1d08" stroke-width="2"/><path d="M20 26c4-8 20-8 24 0" fill="#fff6c2" opacity=".9"/>` : `<path d="M8 28c0-12 10-18 24-18s24 6 24 18z" fill="url(#${u}w)" stroke="#3d1d08" stroke-width="2.2"/>`}
      <rect x="8" y="27" width="48" height="27" rx="3" fill="url(#${u}w)" stroke="#3d1d08" stroke-width="2.2"/>
      <path d="M8 34h48M8 47h48" stroke="url(#${u}g)" stroke-width="4"/><rect x="26" y="29" width="12" height="13" rx="2" fill="url(#${u}g)" stroke="#3d1d08" stroke-width="2"/>
      <circle cx="32" cy="35" r="2.4" fill="#3d1d08"/><path d="M14 13c4-2 8-3 12-3" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>`); },
  };
  G.resArt = (k) => k === 'gems' ? G.ART.gems() : k.startsWith('egg_') ? `<div class="bab art">${G.babSVG(k.slice(4), 'a' + (++AID))}</div>` : G.ART[k] ? G.ART[k]() : G.resIco(k);

  /* ================== RÉCOMPENSES : tuiles illustrées, rareté, apparition en cascade ================== */
  const RW_RAR = { jus: 'C', ore: 'C', keys: 'C', frag: 'R', gems: 'R', cristal: 'R', bulbiz2: 'E', bulbiz3: 'L', eclat: 'L', egg_mystere: 'E', egg_astral: 'L', egg_cosmique: 'M' };
  G.rewardGrid = (rw, items = []) => {
    const tiles = Object.entries(rw || {}).filter(([, v]) => v > 0).map(([k, v]) => ({ r: RW_RAR[k] || 'C', art: G.resArt(k), v: G.fmtK(v), n: G.resName(k) }))
      .concat(items.map(id => ({ r: G.ITEMS[id].r, art: G.ITEMS[id].ico, v: '1', n: G.ITEMS[id].n, item: 1 })));
    tiles.sort((a, b) => G.RARITY[a.r].ord - G.RARITY[b.r].ord);
    return `<div class="rw7 rw8">${tiles.map((t, i) => `<div class="t r-${t.r} ${t.item ? 'it' : ''}" style="--i:${i}"><i>${t.art}</i><b>${t.v}</b><small>${G.esc(t.n)}</small>${G.RARITY[t.r].ord >= 3 ? '<em class="rays"></em>' : ''}</div>`).join('')}</div>`;
  };

  /* ================== SAC : ressources utiles seulement, illustrées ================== */
  const HIDDEN_RES = ['gland', 'poils', 'dust'];
  const _bag = G.bagGrid;
  G.bagGrid = function () {
    _bag();
    const el = G.$cur('.bag3'); if (!el) return;
    const sets = G.$('#bSets', el); if (sets) sets.remove();
    G.$$('.bag-res .br', el).forEach(c => {
      const name = (c.querySelector('small') || {}).textContent || '';
      const k = Object.keys(G.RES).find(x => G.RES[x].n === name);
      if (k && (HIDDEN_RES.includes(k) || (k === 'gland'))) { c.remove(); return; }
      if (k && G.ART[k]) { c.querySelector('i').innerHTML = G.ART[k](); c.classList.add('art8', 'r-' + (RW_RAR[k] || 'C')); }
    });
    // doublon « Vœu » (ancienne ressource) : on n'en garde qu'un
    const seen = new Set(); G.$$('.bag-res .br', el).forEach(c => { const n = (c.querySelector('small') || {}).textContent; if (seen.has(n)) c.remove(); seen.add(n); });
  };

  /* ================== ÉCONOMIE ================== */
  // XP TRAIN : une clé vaut environ un niveau au niveau moyen de l'équipe (référence : 70,8K par clé à haut niveau)
  G.ECO.xpTrain = (L, k = 1) => Math.round((G.xpNeed(Math.max(1, L)) * 0.9 + 600) * k);
  // Donjon BOSS : pierres d'évolution, XP et un vrai paquet de Minerai pour améliorer les objets
  G.ECO.bossDung = (L, k = 1) => ({ ore: Math.round((300 + L * 30) * k), cristal: k >= 4 ? 2 : 1 });

  /* ================== MIGRATION V8 ================== */
  const _mig = G.migrate;
  G.migrate = function () {
    _mig();
    const S = G.S;
    if (!S.v8) {
      // la Poussière de Slip ne servait plus (reforge et éveil retirés) : convertie en Minerai
      if (S.res && S.res.dust) { S.res.ore = (S.res.ore || 0) + S.res.dust * 5; S.res.dust = 0; }
      S.v8 = 1;
    }
  };
})(window.G);
