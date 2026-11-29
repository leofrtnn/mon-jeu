/* =========================================================
   SLIPLAND V5 — Refonte stratégique
   - 5 éléments (Bois > Terre > Eau > Feu > Métal > Bois), avantage x2 / désavantage x0,5
   - 3 rôles (Tank, Attaquant, Soigneur) ; les tanks sont ciblés en priorité
   - statuts complets (brûlure, poison, saignement, étourdissement, protection, ATQ+, DÉF+,
     ralentissement, vol de vie, contre-attaque)
   - évolution en 5 stades avec plafonds de niveau, compétences à débloquer
   - Le Gouffre : donjon principal de milliers de niveaux
   - événements temporaires pilotés par des données, missions quotidiennes ciblées
   ========================================================= */
(function (G) {
  'use strict';
  const I = (n) => G.icon(n);

  /* ================== ÉLÉMENTS ================== */
  // Les clés internes restent identiques pour ne casser aucune sauvegarde.
  Object.assign(G.TYPES.POILU,    { n: 'Bois',  ico: I('leaf'),     col: '#5fbf4a', beats: 'GLUANT',   why: 'Les racines boivent la terre' });
  Object.assign(G.TYPES.GLUANT,   { n: 'Terre', ico: I('mountain'), col: '#c99752', beats: 'FROID',    why: 'La terre absorbe l\'eau' });
  Object.assign(G.TYPES.FROID,    { n: 'Eau',   ico: I('drop'),     col: '#3fa2f0', beats: 'CHAUD',    why: 'L\'eau éteint le feu' });
  Object.assign(G.TYPES.CHAUD,    { n: 'Feu',   ico: I('fire'),     col: '#ff6a3d', beats: 'COSMIQUE', why: 'Le feu fait fondre le métal' });
  Object.assign(G.TYPES.COSMIQUE, { n: 'Métal', ico: I('gear'),     col: '#a9b8cc', beats: 'POILU',    why: 'Le métal tranche le bois' });
  G.TYPE_ORDER = ['POILU', 'GLUANT', 'FROID', 'CHAUD', 'COSMIQUE'];
  G.TYPE_ADV = 2; G.TYPE_DIS = 0.5;
  G.typeMult = (a, b) => {
    if (!a || !b || !G.TYPES[a] || !G.TYPES[b]) return 1;
    if (G.TYPES[a].beats === b) return G.TYPE_ADV;
    if (G.TYPES[b].beats === a) return G.TYPE_DIS;
    return 1;
  };
  G.weakTo = (t) => G.TYPE_ORDER.find(k => G.TYPES[k].beats === t);

  /* ================== RÔLES ================== */
  G.ROLES = {
    tank: { n: 'Tank', ico: I('shield'), col: '#4f8bff', d: 'Grande résistance et défense. Tant qu\'un tank est debout, les attaques ciblées ennemies doivent le viser (sauf compétence qui contourne).' },
    atk:  { n: 'Attaquant', ico: I('sword'), col: '#ff6a3d', d: 'Spécialiste des dégâts : coups rapides, critiques, attaques de zone.' },
    sup:  { n: 'Soigneur', ico: I('heal'), col: '#4ee07a', d: 'Soigne, protège, renforce et purifie ses alliés.' },
  };
  G.ROLE_OF = { TANK: 'tank', ASSASSIN: 'atk', MAGE: 'atk', BERSERKER: 'atk', SOIGNEUR: 'sup', BARDE: 'sup' };
  G.roleOf = (cls) => G.ROLE_OF[cls] || 'atk';
  G.roleTag = (cls) => { const R = G.ROLES[G.roleOf(cls)]; return `<span class="role-tag r-${G.roleOf(cls)}">${R.ico}${R.n}</span>`; };
  // Cibles possibles d'une attaque ciblée : provocation d'abord, puis les tanks, sauf compétence qui contourne
  G.targetPool = function (foes, sk) {
    const tz = foes.filter(x => x.st.provoc); if (tz.length) return tz;
    if (sk && sk.pt) return foes;
    const tanks = foes.filter(x => G.roleOf(x.cls) === 'tank');
    return tanks.length ? tanks : foes;
  };

  /* ================== STATUTS ================== */
  const ST = G.STATUS;
  Object.assign(ST.mou,     { n: 'Étourdissement', ico: I('stun'), d: 'Passe son prochain tour.' });
  Object.assign(ST.brule,   { n: 'Brûlure', ico: I('fire'), d: 'Perd 7 % de ses PV max au début de chaque tour.' });
  Object.assign(ST.irrite,  { n: 'Poison', ico: I('poison'), d: 'Perd 4 % de ses PV max par cumul au début de chaque tour (6 cumuls max).' });
  Object.assign(ST.gele,    { n: 'Rétréci', ico: I('snow'), d: '-30 % d\'ATQ et -30 % de VIT.' });
  Object.assign(ST.faible,  { n: 'Brise-armure', ico: I('defdown'), d: '-35 % de DÉF.' });
  Object.assign(ST.raide,   { n: 'Attaque +', ico: I('atkup'), d: '+35 % d\'ATQ.' });
  Object.assign(ST.blinde,  { n: 'Protection', ico: I('bubble'), d: 'Subit 40 % de dégâts en moins.' });
  Object.assign(ST.esquive, { n: 'Glissant', ico: I('wind'), d: '50 % de chance d\'esquiver.' });
  Object.assign(ST.regen,   { n: 'Régénération', ico: I('regen'), d: 'Récupère 8 % de ses PV max au début de chaque tour.' });
  Object.assign(ST.provoc,  { n: 'Provocation', ico: I('taunt'), d: 'Les ennemis sont obligés de le cibler.' });
  Object.assign(ST.epine,   { n: 'Contre-attaque', ico: I('counter'), d: 'Riposte avec 60 % de son ATQ quand une attaque ciblée le touche.' });
  ST.saigne  = { n: 'Saignement', ico: I('blood'), d: 'Perd 3 % de ses PV max par cumul à chaque tour. Ne disparaît pas avec le temps : seule une purification l\'enlève (10 cumuls max).', bad: 1, stack: 1, max: 10, perm: 1 };
  ST.defup   = { n: 'Défense +', ico: I('defup'), d: '+40 % de DÉF.', bad: 0 };
  ST.lent    = { n: 'Ralentissement', ico: I('snail'), d: '-30 % de VIT : agit moins souvent.', bad: 1 };
  ST.vampire = { n: 'Vol de vie', ico: I('fang'), d: 'Récupère 30 % des dégâts infligés.', bad: 0 };

  // Les compétences utilisent les nouveaux statuts
  const SK = G.SKILLS;
  SK.triplestab.st = [['saigne', 99, 0.35, 1]]; SK.triplestab.d = '3 coups rapides sur des ennemis au hasard. 35 % de Saignement par coup.';
  SK.epines.sst = [['epine', 3], ['defup', 3]]; SK.epines.d = 'Gagne Contre-attaque et Défense + pendant 3 tours, et un petit bouclier.';
  SK.gluant.st = [['lent', 2, 0.7], ['irrite', 2, 0.6]]; SK.gluant.d = 'Englue tous les ennemis : 70 % de Ralentissement et 60 % de Poison.';
  SK.berceuse.st = [['mou', 1, 0.35], ['lent', 2, 0.5]]; SK.berceuse.d = '35 % d\'Étourdissement et 50 % de Ralentissement sur tous les ennemis.';
  SK.rage.sst = [['raide', 3], ['vampire', 3]]; SK.rage.d = 'Frappe et gagne Attaque + et Vol de vie pendant 3 tours.';
  SK.pincefatale.st = [['faible', 2, 1], ['saigne', 99, 1, 2]]; SK.pincefatale.d = 'Grosse pince : Brise-armure et 2 cumuls de Saignement.';
  SK.ombre.pt = 1; SK.ombre.d = 'Contourne les tanks. Ignore 70 % de la DÉF, +30 % de critique.';
  SK.executer.pt = 1; SK.executer.d = 'Contourne les tanks. Dégâts x2,2 sur une cible sous 40 % de PV.';
  SK.kamikaze.pt = 1; SK.kamikaze.d = 'Contourne les tanks. Dégâts énormes, mais perd 12 % de ses PV.';
  G.ULTS.TANK.allySt = [['defup', 2]];
  G.ULTS.ASSASSIN.st = [['saigne', 99, 0.4, 1]]; G.ULTS.ASSASSIN.d = '7 frappes éclair sur des ennemis au hasard, +30 % de critique, 40 % de Saignement.';

  // Vocabulaire des descriptions : les anciens noms de statuts deviennent les noms standards
  const WORDS = [
    [/Mollesse/g, 'Étourdissement'], [/Échauffement/g, 'Brûlure'], [/Irritation/g, 'Poison'],
    [/Débandade \(-DÉF\)/g, 'Brise-armure (-DÉF)'], [/de Débandade/g, 'de Brise-armure'], [/Débandés?/g, 'Brise-armure'],
    [/gagnent Raideur/g, 'gagnent Attaque +'], [/gagne Raideur/g, 'gagne Attaque +'], [/Raideur \(\+35% ATK\)/g, 'Attaque + (+35 % ATQ)'], [/Raideur (\d) tours/g, 'Attaque + $1 tours'], [/, Raideur et/g, ', Attaque + et'],
    [/Capotés?/g, 'Protégés'], [/Riposte/g, 'Contre-attaque'], [/Brûlante?s?/g, 'de Feu'], [/Glacée?s?/g, 'd\'Eau'],
  ];
  const fixText = (s) => typeof s === 'string' ? WORDS.reduce((a, [r, b]) => a.replace(r, b), s) : s;
  [G.SKILLS, G.ULTS, G.PASSIVES, G.ITEMS, G.RELICS].forEach(tbl => { if (tbl) for (const k in tbl) if (tbl[k] && tbl[k].d) tbl[k].d = fixText(tbl[k].d); });
  (G.COMBOS || []).forEach(c => { c.d = fixText(c.d); });

  /* ================== ÉVOLUTION : 5 STADES ================== */
  G.ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
  G.EVO_MAX = 5;
  G.EVO_CAPS = [0, 20, 35, 50, 65, 80]; // niveau max selon le stade
  G.lvlCap = (e) => G.EVO_CAPS[Math.min(5, Math.max(1, (e && e.evo) || 1))];
  // coût de base pour passer du stade s au stade s+1 ; multiplié selon la rareté
  G.EVO_REQ = [null,
    { lvl: 20, cristal: 2, jus: 1500 },
    { lvl: 35, cristal: 6, jus: 9000, cond: 'aff1' },
    { lvl: 50, cristal: 12, jus: 30000, cond: 'bat15' },
    { lvl: 65, cristal: 22, jus: 90000, cond: 'asc1' },
  ];
  G.EVO_RAR = { C: 0.8, R: 1, E: 1.25, L: 1.5, M: 1.8, S: 1.8 };
  G.EVO_BONUS = ['', '', 'Niveau max 35, +12 % de stats, 3e compétence débloquée', 'Nouvelle forme, niveau max 50', 'Passif éveillé (x1,5), aura, niveau max 65', 'Forme finale, étoiles, niveau max 80'];
  G.stageFromEvo = function (sid, evo) {
    const mx = G.maxStage(sid);
    if (mx >= 2) return evo >= 5 ? 2 : evo >= 3 ? 1 : 0;
    if (mx === 1) return evo >= 3 ? 1 : 0;
    return 0;
  };
  G.evoCheck = function (sid) {
    const e = G.S.coll[sid]; if (!e) return null;
    const s = e.evo || 1; if (s >= G.EVO_MAX) return { max: true };
    const base = G.EVO_REQ[s], k = G.EVO_RAR[G.SPECIES[sid].r] || 1;
    const R = Object.assign({}, base, { cristal: Math.max(1, Math.round(base.cristal * k)), jus: Math.round(base.jus * k / 100) * 100 });
    const checks = [
      { n: `Niveau ${R.lvl} (niveau max du stade ${G.ROMAN[s]})`, ok: e.lvl >= R.lvl },
      { n: `${R.cristal} ${G.RES.cristal.ico} Cristaux`, ok: G.res('cristal') >= R.cristal, have: G.res('cristal'), need: R.cristal },
      { n: `${G.fmtK(R.jus)} ${G.RES.jus.ico} Jus de Zob`, ok: G.res('jus') >= R.jus },
    ];
    if (R.cond) checks.push({ n: G.COND[R.cond].n, ok: G.COND[R.cond].ok(e) });
    return { s, R, checks, ok: checks.every(c => c.ok) };
  };
  G.doEvolve = function (sid) {
    const c = G.evoCheck(sid); if (!c || !c.ok) return false;
    const e = G.S.coll[sid];
    G.addRes({ cristal: -c.R.cristal, jus: -c.R.jus });
    e.evo = c.s + 1;
    const ns = G.stageFromEvo(sid, e.evo);
    if (ns > (e.stage || 0)) { e.stage = ns; G.S.dex.caught[G.formKey(sid, ns)] = 1; G.markSeen(sid, ns); }
    G.stat('evos'); G.statMax('maxEvo', e.evo); G.addBP(10); G.save();
    return true;
  };
  G.COND.aff1.n = 'Affinité ' + I('heart') + ' 1';
  G.ASC_REQ[1].obj = { n: 'Atteindre le stade III', ok: (e) => (e.evo || 1) >= 3 };
  G.ASC_REQ[3].obj = { n: 'Atteindre le stade V', ok: (e) => (e.evo || 1) >= 5 };
  G.ASC_REQ[4].obj.n = 'Affinité ' + I('heart') + ' 5';
  G.ASC_BONUS = [
    { n: '★1 — Éveil', d: '+10 % de stats, +5 % de critique' },
    { n: '★2 — Persévérance', d: '+10 % de stats, bouclier de départ 10 %' },
    { n: '★3 — Transcendance', d: '+10 % de stats, +20 de jauge de Raideur au départ' },
    { n: '★4 — Apothéose', d: '+10 % de stats, régénération 3 % par tour' },
    { n: '★5 — Légende Vivante', d: '+10 % de stats, +15 % de dégâts infligés' },
  ];
  G.ascCheck = function (sid) {
    const e = G.S.coll[sid]; const a = e.asc || 0; if (a >= G.ASC_MAX) return { max: true };
    const R = G.ASC_REQ[a];
    const checks = [
      { n: `${R.eclat} ${G.RES.eclat.ico} Éclats`, ok: G.res('eclat') >= R.eclat },
      { n: `${G.fmtK(R.ore)} ${G.RES.ore.ico} Minerai`, ok: G.res('ore') >= R.ore },
      { n: R.obj.n, ok: R.obj.ok(e), obj: 1 },
    ];
    return { a, R, checks, ok: checks.every(c => c.ok), objDone: checks.filter(c => c.ok).length };
  };
  G.secretCheck = function (sid) {
    const SF = G.SECRET_FORMS[sid], e = G.S.coll[sid]; if (!SF || !e || e.sf) return null;
    const checks = [{ n: 'Stade V', ok: (e.evo || 1) >= 5 }, { n: '3 ' + G.RES.gland.ico + ' Glands Mystiques', ok: G.res('gland') >= 3 }, { n: SF.cond, ok: SF.ok(e) }];
    return { checks, ok: checks.every(c => c.ok) };
  };

  // Statistiques : bonus d'évolution recalibrés pour 5 stades (V ≈ +48 %), passif éveillé au stade IV
  const _calc = G.calcStats;
  G.calcStats = function (sid, e, ctx = {}) {
    const evo = (e && e.evo) || 1;
    const fake = Object.assign({}, e, { evo: 1 });
    const out = _calc(sid, fake, ctx);
    const evoM = 1 + 0.12 * (evo - 1);
    out.hp = Math.round(out.hp * evoM); out.atk = Math.round(out.atk * evoM); out.def = Math.round(out.def * evoM);
    out.spd = Math.round(out.spd * (1 + 0.02 * (evo - 1)));
    if (evo >= 4) { const P = G.PASSIVES[G.SPECIES[sid].ps]; if (P) { const f = {}; G.addMods(f, P.f, 0.5); if (f.hp) { out.hp = Math.round(out.hp * (1 + f.hp)); delete f.hp; } if (f.crit) { out.crit = G.clamp(out.crit + f.crit, 0, 0.95); delete f.crit; } for (const k in f) out.f[k] = (out.f[k] || 0) + f[k]; } }
    return out;
  };

  // Compétences : la 2e se débloque au niveau 5, la 3e au stade II ; puissance selon le stade
  G.SKILL_UNLOCK = [{ n: 'Disponible dès le départ' }, { lvl: 5, n: 'Se débloque au niveau 5' }, { evo: 2, n: 'Se débloque au stade II' }];
  G.skillUnlocked = (e, i) => { const U = G.SKILL_UNLOCK[i]; if (!U || !e) return true; return (!U.lvl || e.lvl >= U.lvl) && (!U.evo || (e.evo || 1) >= U.evo); };
  const _skills = G.skillsFor;
  G.skillsFor = function (sid, stage, boss, own) {
    let list = _skills(sid, stage, boss, own);
    const e = own && !boss && G.S && G.S.coll[sid];
    if (e) {
      const evo = e.evo || 1;
      const pw = 1 + 0.08 * (evo - 1) + (evo >= 4 ? 0.1 : 0) + (evo >= 5 ? 0.1 : 0) + (e.sf ? 0.1 : 0);
      list.forEach(s => { s.pw = pw; });
      list = list.filter((s, i) => s.ult || G.skillUnlocked(e, i));
    }
    return list;
  };

  /* ================== GAIN D'XP : statistique de montée de niveau ================== */
  const _gx = G.gainXp;
  G.gainXp = function (sid, amount) { const ups = _gx(sid, amount); if (ups > 0) G.stat('levelups', ups); return ups; };
  const _eq = G.equip;
  G.equip = function (sid, iid) { const r = _eq.apply(this, arguments); if (iid) G.stat('equips'); return r; };

  /* ================== LE GOUFFRE : DONJON PRINCIPAL ================== */
  // Tout est piloté par cette configuration (modifiable sans toucher au code)
  G.GOUFFRE = {
    bossEvery: 10, majorEvery: 50, eliteEvery: 5,
    lvlOf: (n) => Math.min(80, Math.round(1 + (n - 1) * 0.85)),       // niveau des ennemis
    overK: (n) => (n > 94 ? 1 + 0.012 * (n - 94) : 1) * (1 + Math.min(0.25, n * 0.004)), // puissance en plus (au-delà du niveau 80 notamment)
    count: (n) => n < 3 ? 2 : n < 12 ? 3 : 4,
    reward: (n) => ({ jus: Math.round(120 + 30 * Math.pow(n, 1.12)), ore: Math.round(20 + 7 * Math.pow(n, 1.05)) }),
    bossReward: (n) => ({ cristal: 1 + Math.floor(n / 60), gems: 25, ore: Math.round(150 + 12 * n), frag: 1 }),
    majorReward: (n) => ({ gems: 120, eclat: 3 + Math.floor(n / 100), egg_mystere: 1, gland: n % 200 === 0 ? 1 : 0 }),
    milestones: [25, 50, 75, 100, 150, 200, 250, 300, 400, 500, 650, 800, 1000, 1250, 1500, 2000, 2500, 3000, 4000, 5000],
    milestoneReward: (m) => ({ gems: 100 + Math.round(m / 2), egg_astral: m >= 100 ? 1 : 0, egg_mystere: 1, cristal: 2 + Math.floor(m / 100) }),
  };
  G.gouffreState = () => { G.S.gouffre = Object.assign({ lvl: 1, best: 0, ms: {}, tries: 0 }, G.S.gouffre || {}); return G.S.gouffre; };
  // élément dominant du bloc de 10 niveaux (rotation) : à contrer avec le bon élément
  G.gouffreTheme = (n) => G.TYPE_ORDER[Math.floor((n - 1) / 10) % 5];
  G.gouffreKind = (n) => n % G.GOUFFRE.majorEvery === 0 ? 'major' : n % G.GOUFFRE.bossEvery === 0 ? 'boss' : n % G.GOUFFRE.eliteEvery === 0 ? 'elite' : 'normal';
  const BOSS_POOL = () => Object.keys(G.BOSSES).filter(k => k !== 'db_couillo' && G.BOSSES[k].sk);
  function scaleUnit(u, k) { if (k === 1) return u; u.maxhp = Math.round(u.maxhp * k); u.hp = u.maxhp; u.atk = Math.round(u.atk * Math.pow(k, 0.8)); u.def = Math.round(u.def * Math.pow(k, 0.6)); return u; }
  G.gouffreFoes = function (n) {
    const rng = G.seeded(G.hash('gouffre' + n));
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const C = G.GOUFFRE, lvl = C.lvlOf(n), k = C.overK(n), kind = G.gouffreKind(n), theme = G.gouffreTheme(n);
    const rarOk = (r) => r === 'C' || (r === 'R' && n >= 8) || (r === 'E' && n >= 30) || (r === 'L' && n >= 80) || (r === 'M' && n >= 200);
    const pool = G.SPECIES_LIST.filter(s => !s.secret && !s.event && rarOk(s.r));
    const themed = pool.filter(s => s.t === theme);
    const foes = [];
    if (kind === 'boss' || kind === 'major') {
      const bp = BOSS_POOL(); const bid = bp[Math.floor(n / C.bossEvery) % bp.length];
      const b = G.makeEnemy(bid, lvl + (kind === 'major' ? 3 : 1), { boss: true });
      if (G.BOSSES[bid].mech) b.mech = G.BOSSES[bid].mech;
      b.type = theme; b.maxhp = Math.round(b.maxhp * 1.3); b.hp = b.maxhp; if (kind === 'major') { b.maxhp = Math.round(b.maxhp * 1.6); b.hp = b.maxhp; b.atk = Math.round(b.atk * 1.15); b.name = 'Gardien ' + b.name; }
      foes.push(scaleUnit(b, k));
      const adds = Math.min(3, Math.floor(n / 30) + (kind === 'major' ? 1 : 0));
      for (let i = 0; i < adds; i++) foes.push(scaleUnit(G.makeEnemy(pick(themed.length ? themed : pool).id, Math.max(1, lvl - 2), { elite: kind === 'major' && i === 0 }), k));
    } else {
      const cnt = C.count(n);
      // au moins un tank dès le niveau 6 pour que le ciblage compte
      const tanks = pool.filter(s => s.c === 'TANK');
      for (let i = 0; i < cnt; i++) {
        const src = (i === 0 && n >= 6 && tanks.length) ? tanks : (rng() < 0.65 && themed.length ? themed : pool);
        const sp = pick(src);
        foes.push(scaleUnit(G.makeEnemy(sp.id, Math.max(1, lvl - (i ? 1 : 0)), { elite: kind === 'elite' && i === 0 }), k));
      }
    }
    return foes;
  };
  G.gouffreRewards = function (n) {
    const C = G.GOUFFRE, kind = G.gouffreKind(n), r = Object.assign({}, C.reward(n));
    if (kind === 'boss' || kind === 'major') G.addMods(r, C.bossReward(n));
    if (kind === 'major') G.addMods(r, C.majorReward(n));
    if (kind === 'elite') r.gems = (r.gems || 0) + 8;
    for (const kk in r) if (!r[kk]) delete r[kk];
    return r;
  };
  G.gouffreXp = (n) => Math.round(40 + 14 * Math.pow(n, 1.08));
  // gain d'une victoire : récompenses, XP de l'équipe, objet sur les boss
  G.gouffreWin = function (n, sids) {
    const g = G.gouffreState();
    const rw = G.gouffreRewards(n); G.addRes(rw);
    const xp = G.gouffreXp(n); const ups = {};
    sids.forEach(s => { ups[s] = G.gainXp(s, xp); });
    let item = null;
    if (G.gouffreKind(n) === 'boss' || G.gouffreKind(n) === 'major') {
      const rar = n >= 300 ? 'L' : n >= 120 ? 'E' : n >= 40 ? 'R' : 'C';
      const cand = Object.keys(G.ITEMS).filter(k => G.ITEMS[k].r === rar && !G.ITEMS[k].boss);
      if (cand.length) { item = G.pick(cand); G.giveItem(item); }
      G.stat('bosses');
    }
    g.best = Math.max(g.best, n); if (g.lvl === n) g.lvl = n + 1;
    G.stat('gouffre'); G.stat('wins'); G.statMax('gouffreBest', g.best); G.addBP(3);
    G.save();
    return { rw, xp, ups, item };
  };
  G.gouffreMilestones = () => G.GOUFFRE.milestones.map(m => ({ m, ok: G.gouffreState().best >= m, claimed: !!G.gouffreState().ms[m], r: G.GOUFFRE.milestoneReward(m) }));
  G.claimMilestone = function (m) { const g = G.gouffreState(); if (g.best < m || g.ms[m]) return false; g.ms[m] = 1; const r = G.GOUFFRE.milestoneReward(m); for (const k in r) if (!r[k]) delete r[k]; G.addRes(r); G.save(); return r; };

  // Le coffre passif produit plus avec la progression dans le Gouffre
  const _clv = G.chestLv;
  G.chestLv = () => Math.min(60, _clv() + Math.floor(G.gouffreState().best / 12));

  /* ================== ÉVÉNEMENTS TEMPORAIRES (données) ================== */
  // Un événement dure 7 jours ; ils tournent automatiquement. Pour en ajouter un, il suffit d'ajouter une entrée.
  G.EVENTS_CAL = [
    { id: 'eclipse', n: 'Éclipse du Gland', t: 'COSMIQUE', boss: 'debandade', excl: 'zobeclipse', d: 'Le ciel s\'assombrit. Les zobs de Métal sont renforcés et un zob lunaire attend son dresseur.' },
    { id: 'braise', n: 'Festival de la Braise', t: 'CHAUD', boss: 'priapos', excl: 'braisouille', d: 'Les volcans du Slip entrent en fête. Les zobs de Feu sont à l\'honneur.' },
    { id: 'maree', n: 'Grande Marée Molle', t: 'FROID', boss: 'reinemorpion', excl: 'zobeclipse', d: 'La marée monte sur les Caleçons Humides. Les zobs d\'Eau se déchaînent.' },
    { id: 'mue', n: 'La Grande Mue', t: 'POILU', boss: 'prepuceancestral', excl: 'braisouille', d: 'Saison de la mue : les poils repoussent plus forts que jamais.' },
  ];
  G.EVT_TRIES = 3;
  G.EVT_SHOP = [
    { id: 'excl', n: 'Zob exclusif de l\'événement', cost: 400, once: 1 },
    { id: 'egg', n: 'Œuf Astral', cost: 150, r: { egg_astral: 1 } },
    { id: 'cristal', n: '5 Cristaux d\'Évolution', cost: 90, r: { cristal: 5 } },
    { id: 'gland', n: 'Gland Mystique', cost: 250, r: { gland: 1 }, max: 2 },
    { id: 'eclat', n: '8 Éclats d\'Ascension', cost: 80, r: { eclat: 8 } },
  ];
  G.eventNow = function (t = Date.now()) {
    const week = Math.floor(G.dayIndex() / 7);
    const E = G.EVENTS_CAL[week % G.EVENTS_CAL.length];
    const end = (week + 1) * 7; // en jours
    return Object.assign({ week, endsIn: (end - G.dayIndex()) * 86400000 - (Date.now() - new Date().setHours(0, 0, 0, 0)) }, E);
  };
  G.evtState = function () {
    const E = G.eventNow();
    let s = G.S.evt;
    if (!s || s.week !== E.week) s = G.S.evt = { week: E.week, id: E.id, tokens: 0, stage: 1, bought: {}, date: '', tries: G.EVT_TRIES };
    if (s.date !== G.today()) { s.date = G.today(); s.tries = G.EVT_TRIES; }
    return s;
  };

  /* Créatures exclusives d'événement (absentes des œufs) */
  const EV_SPECIES = [
    { id: 'zobeclipse', n: 'Zob Éclipsé', c: 'MAGE', t: 'COSMIQUE', f: 'COSMIC', r: 'L', b: [4], event: 1, secret: 'Exclusif à un événement temporaire',
      lk: { h: 230, s: 30, l: 80, len: 1.1, eyes: 'star', mouth: 'smile', hat: 'halo', wpn: 'wand', ex: ['stars', 'aura'] },
      sk: ['etincelle', 'foudre', 'laser'], ps: 'assomme', pers: 'Rêveur cosmique',
      d: 'Il n\'apparaît que pendant les éclipses et les grandes marées. Personne ne sait d\'où il vient. Lui non plus.',
      q: ['La lune me parle.', 'Éclipse totale !', 'Je brille dans le noir.'], v: 'La nuit est à nous.',
      evo: [{ n: 'Zob Éclipsé Total', lk: { len: 1.25, hat: 'crown' } }, { n: 'Zob Éclipse', lk: { h: 260, l: 55, ex: ['stars', 'aura', 'wings'] } }] },
    { id: 'braisouille', n: 'Braisouille', c: 'BERSERKER', t: 'CHAUD', f: 'VELU', r: 'E', b: [3], event: 1, secret: 'Exclusif à un événement temporaire',
      lk: { h: 18, s: 95, l: 55, w: 1.2, eyes: 'angry', mouth: 'fangs', hat: 'horns', wpn: 'none', ex: ['flames'] },
      sk: ['claque', 'rage', 'saignee'], ps: 'brulant', pers: 'Fêtard incandescent',
      d: 'La mascotte du Festival de la Braise. Il danse sur les braises et ne comprend pas pourquoi les autres crient.',
      q: ['Ça chauffe !', 'Danse avec moi !', 'Encore un peu de braise ?'], v: 'Meilleure fête de l\'année.',
      evo: [{ n: 'Grande Braisouille', lk: { w: 1.35, ex: ['flames', 'aura'] } }] },
  ];
  EV_SPECIES.forEach(sp => { if (!G.SPECIES[sp.id]) { G.SPECIES[sp.id] = sp; G.SPECIES_LIST.push(sp); } });
  G.buyEvent = function (id) {
    const s = G.evtState(), E = G.eventNow(), it = G.EVT_SHOP.find(x => x.id === id); if (!it) return false;
    const n = s.bought[id] || 0;
    if (it.once && n) return false; if (it.max && n >= it.max) return false;
    if (s.tokens < it.cost) return false;
    s.tokens -= it.cost; s.bought[id] = n + 1;
    if (id === 'excl') G.addCreature(E.excl, { shiny: false }); else G.addRes(it.r);
    G.save(); return true;
  };

  /* ================== QUÊTES DU JOUR : missions demandées ================== */
  G.QUEST_CORE = [
    { st: 'gouffre', v: 3, n: 'Franchir 3 niveaux du Gouffre', gems: 50 },
    { st: 'levelups', v: 5, n: 'Faire monter 5 niveaux à tes créatures', gems: 40 },
    { st: 'keysUsed', v: 2, n: 'Participer à 2 entraînements', gems: 45 },
    { st: 'bosses', v: 1, n: 'Vaincre 1 boss', gems: 60 },
  ];
  G.QUEST_EXTRA = [
    { st: 'evos', v: 1, n: 'Faire évoluer une créature', gems: 80 },
    { st: 'forges', v: 2, n: 'Améliorer 2 fois un équipement', gems: 40 },
    { st: 'equips', v: 2, n: 'Équiper 2 objets', gems: 30 },
    { st: 'dbossTries', v: 1, n: 'Affronter le boss du jour', gems: 40 },
    { st: 'wins', v: 8, n: 'Gagner 8 combats', gems: 40 },
    { st: 'pulls', v: 2, n: 'Faire éclore 2 œufs', gems: 35 },
  ];
  G.refreshQuests = function () {
    const day = G.today();
    if (G.S.quests.date === day && G.S.quests.list.length >= 6 && G.S.quests.v5) return;
    const rng = G.seeded(G.hash(day + (G.S.created || 0) + 'v5'));
    const extra = G.QUEST_EXTRA.slice(), list = G.QUEST_CORE.slice();
    while (list.length < 6) list.push(extra.splice(Math.floor(rng() * extra.length), 1)[0]);
    G.S.quests = { date: day, v5: 1, list: list.map(q => ({ st: q.st, v: q.v, n: q.n, gems: q.gems, base: G.S.stats[q.st] || 0, claimed: false })), final: false };
  };

  /* ================== MIGRATION DES SAUVEGARDES ================== */
  const EVO_MAP = [1, 1, 2, 3, 3, 4, 5, 5, 5]; // ancien stade (1-8) -> nouveau stade (1-5), formes conservées
  const _mig = G.migrate;
  G.migrate = function () {
    _mig();
    const S = G.S;
    if (!S.v5) {
      for (const sid in S.coll) {
        const e = S.coll[sid]; if (!G.SPECIES[sid]) continue;
        e.evo = EVO_MAP[Math.min(8, Math.max(1, e.evo || 1))];
      }
      S.stats.maxEvo = Math.max(1, ...Object.values(S.coll).map(e => e.evo || 1));
      if (S.quests) S.quests.date = ''; // nouvelles quêtes v5
      S.v5 = 1;
    }
    G.gouffreState(); G.evtState();
  };
})(window.G);
