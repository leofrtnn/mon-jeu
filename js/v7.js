/* =========================================================
   SLIPLAND V7 — Fidélité au jeu de référence
   - suppression des mécaniques inventées (voir docs/AUDIT_V7.md)
   - expérience : uniquement par objets d'XP donnés à la main (aucun gain en combat)
   - équipement : butin seulement sur les boss et dans les coffres
   - 4 emplacements : tête, cou, mains, pieds
   - combats plus lents et lisibles (journal, vitesses normale / accélérée / rapide)
   ========================================================= */
(function (G) {
  'use strict';
  const I = (n) => G.icon(n);

  /* ================== 1. MÉCANIQUES INVENTÉES : NEUTRALISÉES ================== */
  // Ultimes et jauge de Raideur, combos de statuts et de compétences : absents du jeu de référence
  G.NO_ULT = 1; G.ULTS = {}; G.ULT_NAMES = {};
  G.NO_COMBOS = 1; G.skillCombo = () => null;
  // Factions, synergies d'équipe, natures, affinité, talents, arbre de la Virilité, maîtrise de faction
  G.synergies = () => [];
  G.globalMods = () => ({ m: {}, f: {} });
  G.affinity = () => 0;
  G.factionMastered = () => false;
  (G.NATURES || []).forEach(n => { n.m = {}; n.f = {}; });
  G.perkPrompt = async () => {};
  // Entraînement de statistiques (ATQ/DÉF/VIT/PV) : remplacé par les donjons d'entraînement (XP et boss)
  G.doTrain = () => false;
  // Évolutions secrètes par condition (Glands Mystiques) : absentes de la référence
  G.SECRET_FORMS = {};
  G.secretCheck = () => null;
  G.doSecret = () => false;
  // Expéditions (runs à salles, reliques, météo, événements aléatoires, casino...) : retirées
  G.newRun = () => G.gouffreScreen();
  G.resumeRun = () => G.gouffreScreen();
  G.RUN = null;
  // Écrans retirés (Arbre de la Virilité, Succès, Défis d'étages, Garde-robe) : redirigés
  G.floorsScreen = () => G.gouffreScreen();
  G.treeScreen = () => G.home();
  G.achScreen = () => G.tracksScreen();
  G.wardrobeScreen = () => G.home();
  G.checkAch = () => {};

  // Ressources des systèmes retirés : converties en ressources conservées
  const CONVERT = { poils: ['ore', 1], gland: ['eclat', 1], dust: ['ore', 5] };
  const _add = G.addRes;
  G.addRes = function (obj, mult) {
    if (!obj) return;
    const o = {};
    for (const k in obj) { const c = CONVERT[k]; if (c && obj[k] > 0) o[c[0]] = (o[c[0]] || 0) + obj[k] * c[1]; else o[k] = (o[k] || 0) + obj[k]; }
    return _add.call(this, o, mult);
  };

  /* ================== 2. ÉVOLUTION : niveau max + pierres d'évolution ================== */
  // Référence : il faut des pierres d'évolution pour dépasser les paliers de niveau ; pas de conditions annexes
  G.evoCheck = function (sid) {
    const e = G.S.coll[sid]; if (!e) return null;
    const s = e.evo || 1; if (s >= G.EVO_MAX) return { max: true };
    const base = G.EVO_REQ[s], k = G.EVO_RAR[G.SPECIES[sid].r] || 1;
    const R = { lvl: base.lvl, cristal: Math.max(1, Math.round(base.cristal * k)), jus: 0 };
    const checks = [
      { n: `Niveau ${R.lvl} (niveau max du stade ${G.ROMAN[s]})`, ok: e.lvl >= R.lvl },
      { n: `${R.cristal} ${G.RES.cristal.ico} Pierres d'évolution`, ok: G.res('cristal') >= R.cristal, have: G.res('cristal'), need: R.cristal },
    ];
    return { s, R, checks, ok: checks.every(c => c.ok) };
  };
  G.RES.cristal.n = 'Pierre d\'Évolution';
  G.RES.gland = G.RES.eclat; // ancienne ressource : affichée et comptée comme un Vœu
  const _ri = G.resIco, _rn = G.resName;
  G.resIco = (k) => k === 'poils' ? G.RES.ore.ico : _ri(k);
  G.resName = (k) => k === 'poils' ? G.RES.ore.n : _rn(k);

  /* ---------- ascension : uniquement des Vœux (référence : « 0/3 Wishes ») ---------- */
  G.ascNeed = (a) => a + 1;
  G.ascCheck = function (sid) {
    const e = G.S.coll[sid]; if (!e) return null; const a = e.asc || 0;
    if (a >= G.ASC_MAX) return { max: true, a, checks: [], objDone: 0 };
    const need = G.ascNeed(a), have = G.res('eclat');
    return { a, need, have, R: { eclat: need }, checks: [{ n: `${need} ${G.RES.eclat.ico} Vœu${need > 1 ? 'x' : ''}`, ok: have >= need }], ok: have >= need, objDone: Math.min(have, need) };
  };
  G.doAscend = function (sid) {
    const c = G.ascCheck(sid); if (!c || !c.ok) return false;
    G.addRes({ eclat: -c.need }); G.S.coll[sid].asc = c.a + 1;
    G.stat('ascends'); G.statMax('maxAscCre', c.a + 1); G.addBP(15); G.save(); return true;
  };
  // doublon obtenu à l'invocation : il donne un Vœu (au lieu d'étoiles ou de Poils d'Or)
  const _addC = G.addCreature;
  G.addCreature = function (sid, opts = {}) {
    const had = !!G.S.coll[sid];
    const r = _addC.call(this, sid, Object.assign({ shiny: false }, opts));
    if (r && had) { r.entry.stars = 1; r.star = false; r.wish = true; G.addRes({ eclat: 1 }); }
    return r;
  };
  G.RES.jus.n = 'Goutte de sperme'; G.RES.jus.d = 'Objet d\'expérience : donne-le à un Zob depuis sa fiche pour le faire monter de niveau.';

  /* ================== 3. EXPÉRIENCE : aucun gain automatique ================== */
  G.gouffreXp = () => 0;
  // Les étages normaux ne donnent ni XP ni objet : seulement la progression (qui augmente le coffre).
  // Les étages de boss donnent des récompenses de progression ; un équipement est possible, jamais garanti.
  G.GOUFFRE.reward = () => ({});
  G.GOUFFRE.bossReward = (n) => ({ jus: Math.round(600 + 90 * Math.pow(n, 1.1)), cristal: 1 + Math.floor(n / 60), gems: 20, ore: Math.round(100 + 10 * n) });
  G.GOUFFRE.majorReward = (n) => ({ gems: 100, jus: Math.round(1500 + 150 * n), cristal: 2, egg_mystere: 1 });
  G.GOUFFRE.bossItemChance = 0.35;
  G.gouffreRewards = function (n) {
    const C = G.GOUFFRE, kind = G.gouffreKind(n), r = {};
    if (kind === 'boss' || kind === 'major') G.addMods(r, C.bossReward(n));
    if (kind === 'major') G.addMods(r, C.majorReward(n));
    for (const k in r) if (!r[k]) delete r[k];
    return r;
  };
  G.gouffreWin = function (n, sids) {
    const g = G.gouffreState();
    const rw = G.gouffreRewards(n); if (Object.keys(rw).length) G.addRes(rw);
    let item = null;
    const big = G.gouffreKind(n) === 'boss' || G.gouffreKind(n) === 'major';
    if (big) {
      if (Math.random() < (G.gouffreKind(n) === 'major' ? 0.7 : G.GOUFFRE.bossItemChance)) {
        const rar = n >= 300 ? 'L' : n >= 120 ? 'E' : n >= 40 ? 'R' : 'C';
        item = G.randomItemOfRarity(rar); G.giveItem(item);
      }
      G.stat('bosses');
    }
    g.best = Math.max(g.best, n); if (g.lvl === n) g.lvl = n + 1;
    G.stat('gouffre'); G.stat('wins'); G.statMax('gouffreBest', g.best); G.addBP(3);
    G.save();
    return { rw, xp: 0, ups: {}, item };
  };

  /* ================== 4. OBJETS : stats de l'objet, niveau, ascension, effet légendaire ================== */
  // retirés : sets d'objets, sous-statistiques aléatoires, reforge et éveil de rareté (absents de la référence)
  G.setCounts = () => ({});
  const _roll = G.rollInstance;
  G.rollInstance = function (it, opts) { _roll.call(this, it, opts); it.set = null; it.subs = []; it.subUp = 0; return it; };
  G.applySubUps = () => [];
  G.canAwaken = () => false;

  /* ================== 5. QUÊTES DU JOUR : 5 (référence) ================== */
  G.QUEST_EXTRA = G.QUEST_EXTRA.filter(q => !['equips'].includes(q.st));
  G.refreshQuests = function () {
    const day = G.today();
    if (G.S.quests.date === day && G.S.quests.list.length === 5 && G.S.quests.v7) return;
    const rng = G.seeded(G.hash(day + (G.S.created || 0) + 'v7'));
    const extra = G.QUEST_EXTRA.slice(), list = G.QUEST_CORE.slice();
    while (list.length < 5) list.push(extra.splice(Math.floor(rng() * extra.length), 1)[0]);
    G.S.quests = { date: day, v7: 1, list: list.map(q => ({ st: q.st, v: q.v, n: q.n, gems: q.gems, base: G.S.stats[q.st] || 0, claimed: false })) };
  };
  G.QUEST_EXTRA.forEach(q => { if (q.st === 'pulls') q.n = 'Faire 2 invocations'; });

  /* ================== 6. COMBATS : RYTHME ET VITESSES ================== */
  G.SPEEDS = { 1: 'Normale', 2: 'Accélérée', 3: 'Rapide' };
  G.COMBAT_PACE = 1.8; // la vitesse normale est 1,8 fois plus lente qu'avant
  G.sleep = (ms) => new Promise(r => setTimeout(r, ms * (G.BATTLE && !G.BATTLE.over && !G._testPace ? G.COMBAT_PACE : 1) / G.speedMul));
  // journal de combat : chaque action est gardée dans l'ordre
  G.jr = function (html, cls = '') {
    const B = G.BATTLE; if (!B) return;
    B.journal = B.journal || []; B.journal.push({ html, cls, t: B.turn });
    const box = document.getElementById('bjournal'); if (!box) return;
    box.insertAdjacentHTML('beforeend', `<p class="${cls}">${html}</p>`);
    while (box.children.length > 80) box.firstElementChild.remove();
    box.scrollTop = box.scrollHeight;
  };

  /* ================== 7. MIGRATION ================== */
  const _mig = G.migrate;
  G.migrate = function () {
    _mig();
    const S = G.S;
    if (!S.v7) {
      let extraWish = 0;
      for (const sid in S.coll) {
        const e = S.coll[sid];
        // entraînement de stats, talents, cosmétiques, formes secrètes retirés ; étoiles -> vœux
        if ((e.stars || 1) > 1) extraWish += e.stars - 1;
        e.stars = 1; e.train = {}; e.perks = []; e.cos = null; e.sf = 0;
        // 6 emplacements -> 4
        const it = e.items || {};
        e.items = {};
        if (it.tete) e.items.tete = it.tete; if (it.cou) e.items.cou = it.cou;
        if (it.md || it.mg) e.items.mains = it.md || it.mg;
        if (it.pd || it.pg) e.items.pieds = it.pd || it.pg;
      }
      (S.inv || []).forEach(it => { it.set = null; it.subs = []; it.subUp = 0; });
      if (S.run) S.run = null;
      // anciens éclats (gros nombres) -> vœux ; glands -> vœux ; poils d'or -> minerai
      S.res.eclat = Math.ceil((S.res.eclat || 0) / 8) + (S.res.gland || 0) + extraWish; S.res.gland = 0;
      S.res.ore = (S.res.ore || 0) + (S.poils || 0); S.poils = 0;
      if (S.quests) S.quests.date = '';
      S.v7 = 1;
    }
    if (!S.settings.speed || S.settings.speed > 3) S.settings.speed = 1;
  };
})(window.G);
