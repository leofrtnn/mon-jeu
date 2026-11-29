/* =========================================================
   CHIBRE QUEST — Noyau : utilitaires, audio, sauvegarde, méta
   ========================================================= */
(function (G) {
  'use strict';

  /* ---------- Utilitaires ---------- */
  G.$ = (s, r) => (r || document).querySelector(s);
  G.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  G.h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  G.rand = Math.random;
  G.ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  G.pick = (a) => a[Math.floor(Math.random() * a.length)];
  G.chance = (p) => Math.random() < p;
  G.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  G.fmt = (n) => Math.round(n).toLocaleString('fr-FR');
  G.esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  G.hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  G.seeded = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  G.wpick = (weights) => { // {key: weight}
    let tot = 0; for (const k in weights) tot += weights[k];
    let r = Math.random() * tot;
    for (const k in weights) { r -= weights[k]; if (r <= 0) return k; }
    return Object.keys(weights)[0];
  };
  G.speedMul = 1;
  G.sleep = (ms) => new Promise(r => setTimeout(r, ms / G.speedMul));
  G.today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  G.addMods = (dst, src, k = 1) => { if (src) for (const key in src) dst[key] = (dst[key] || 0) + src[key] * k; return dst; };

  /* ---------- Audio (synthé WebAudio) ---------- */
  let ac = null;
  function actx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  // V9 : bus de volume (général > effets / musique)
  let bus = null;
  G.audioBus = function () {
    const a = actx(); if (!a) return null;
    if (!bus) { bus = { master: a.createGain(), sfx: a.createGain(), music: a.createGain() }; bus.sfx.connect(bus.master); bus.music.connect(bus.master); bus.master.connect(a.destination); }
    const st = (G.S && G.S.settings) || {};
    const v = (k, d) => (st[k] === undefined ? d : st[k]);
    bus.master.gain.value = v('volMaster', 0.9); bus.sfx.gain.value = st.sound === 0 ? 0 : v('volSfx', 0.9); bus.music.gain.value = st.music === 0 ? 0 : v('volMusic', 0.55);
    return bus;
  };
  G.actx = actx;
  function tone(freq, dur, type = 'square', vol = 0.08, slide = 0, delay = 0) {
    const a = actx(); if (!a) return;
    const t0 = a.currentTime + delay;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect((G.audioBus() || {}).sfx || a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol = 0.1, delay = 0) {
    const a = actx(); if (!a) return;
    const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf; g.gain.value = vol;
    s.connect(g); g.connect((G.audioBus() || {}).sfx || a.destination); s.start(a.currentTime + delay);
  }
  G.sfx = function (name) {
    if (!G.S || !G.S.settings.sound) return;
    try {
      G.audioBus();
      switch (name) {
        case 'click': tone(660, 0.06, 'square', 0.04); break;
        case 'hit': noise(0.12, 0.12); tone(180, 0.1, 'sawtooth', 0.05, -80); break;
        case 'crit': noise(0.18, 0.16); tone(900, 0.15, 'square', 0.06, -500); tone(1300, 0.1, 'triangle', 0.05, 0, 0.05); break;
        case 'magic': tone(500, 0.25, 'sine', 0.07, 700); tone(750, 0.2, 'triangle', 0.04, 500, 0.05); break;
        case 'heal': tone(523, 0.12, 'sine', 0.06); tone(659, 0.12, 'sine', 0.06, 0, 0.08); tone(784, 0.18, 'sine', 0.06, 0, 0.16); break;
        case 'buff': tone(400, 0.2, 'triangle', 0.06, 400); break;
        case 'miss': tone(300, 0.15, 'sine', 0.05, 300); break;
        case 'boing': tone(150, 0.35, 'sine', 0.12, 350); tone(300, 0.25, 'triangle', 0.05, -150, 0.1); break;
        case 'death': tone(400, 0.6, 'sawtooth', 0.06, -340); break;
        case 'coin': tone(988, 0.08, 'square', 0.05); tone(1319, 0.2, 'square', 0.05, 0, 0.08); break;
        case 'win': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'square', 0.05, 0, i * 0.11)); tone(1047, 0.5, 'triangle', 0.05, 0, 0.45); break;
        case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.05, 0, i * 0.2)); break;
        case 'level': [440, 554, 659, 880].forEach((f, i) => tone(f, 0.12, 'triangle', 0.06, 0, i * 0.07)); break;
        case 'rare': [523, 784, 1047, 1568, 2093].forEach((f, i) => tone(f, 0.2, 'sine', 0.06, 0, i * 0.09)); break;
        case 'boss': tone(80, 1.0, 'sawtooth', 0.09, -30); tone(120, 1.0, 'square', 0.04, -50, 0.2); noise(0.6, 0.06, 0.1); break;
        case 'shield': tone(800, 0.15, 'sine', 0.05, -300); break;
        case 'swoosh': noise(0.15, 0.05); break;
        case 'evolve': [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.06, 0, i * 0.12)); tone(110, 1.6, 'sawtooth', 0.04, 220, 0); noise(0.5, 0.05, 0.9); [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.4, 'sine', 0.05, 0, 1.0 + i * 0.08)); break;
        case 'chest': tone(196, 0.12, 'square', 0.06); tone(262, 0.12, 'square', 0.05, 0, 0.1); noise(0.25, 0.08, 0.25); [784, 988, 1319, 1568].forEach((f, i) => tone(f, 0.18, 'triangle', 0.05, 0, 0.3 + i * 0.07)); break;
        case 'impact': noise(0.08, 0.14); tone(90, 0.16, 'sine', 0.12, -40); break;
      }
    } catch (e) { /* audio non dispo */ }
  };
  G.vibrate = (ms) => { try { if (G.S.settings.vibe && navigator.vibrate) navigator.vibrate(ms); } catch (e) { } };

  /* ---------- Sauvegarde ---------- */
  const KEY = 'chibrequest_save_v1';
  function defaultSave() {
    return {
      v: 1, created: Date.now(), gems: 300, poils: 0,
      coll: {}, dex: { seen: {}, caught: {}, shiny: {} }, inv: [], nextIid: 1,
      upg: {}, stats: {}, ach: {}, daily: { last: '', streak: 0 }, quests: { date: '', list: [] },
      scores: [], settings: { sound: 1, vibe: 1, speed: 1, auto: 0 }, team: [], asc: 0, maxAsc: 0,
      codes: {}, pity: 0, tuto: {}, run: null, name: 'Dresseur de Zobs', starter: false, cosOwned: {}, dexClaimed: {},
    };
  }
  G.load = function () {
    let s = null;
    try { const raw = localStorage.getItem(KEY); if (raw) s = JSON.parse(raw); } catch (e) { s = null; }
    const d = defaultSave();
    if (!s || typeof s !== 'object') s = d;
    for (const k in d) if (s[k] === undefined) s[k] = d[k];
    for (const k in d.settings) if (s.settings[k] === undefined) s.settings[k] = d.settings[k];
    G.S = s;
    G.speedMul = s.settings.speed || 1;
  };
  let saveTimer = null;
  G.save = function (now) {
    clearTimeout(saveTimer);
    const doSave = () => { try { localStorage.setItem(KEY, JSON.stringify(G.S)); } catch (e) { } };
    if (now) doSave(); else saveTimer = setTimeout(doSave, 150);
  };
  G.resetSave = function () { try { localStorage.removeItem(KEY); } catch (e) { } G.load(); };
  window.addEventListener('beforeunload', () => G.save(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(true); });

  /* ---------- Stats & succès ---------- */
  G.stat = function (k, v = 1) {
    G.S.stats[k] = (G.S.stats[k] || 0) + v;
    G.checkAch();
  };
  G.statMax = function (k, v) { if ((G.S.stats[k] || 0) < v) { G.S.stats[k] = v; G.checkAch(); } };
  G.checkAch = function () {
    const st = G.S.stats;
    st.species = Object.keys(G.S.coll).length;
    for (const a of G.ACHIEVEMENTS) {
      if (G.S.ach[a.id]) continue;
      if ((st[a.st] || 0) >= a.v) {
        G.S.ach[a.id] = { t: Date.now(), claimed: false };
        G.toast(`<x-i class=ic-trophy></x-i> Succès débloqué : <b>${a.n}</b>`, 'gold');
      }
    }
  };

  /* ---------- Quêtes quotidiennes ---------- */
  G.refreshQuests = function () {
    const day = G.today();
    if (G.S.quests.date === day && G.S.quests.list.length) return;
    const rng = G.seeded(G.hash(day + (G.S.created || 0)));
    const pool = G.QUEST_POOL.slice(), list = [];
    const used = new Set();
    while (list.length < 3 && pool.length) {
      const i = Math.floor(rng() * pool.length), q = pool.splice(i, 1)[0];
      if (used.has(q.st)) continue; used.add(q.st);
      list.push({ st: q.st, v: q.v, n: q.n, gems: q.gems, base: G.S.stats[q.st] || 0, claimed: false });
    }
    G.S.quests = { date: day, list };
    G.save();
  };
  G.questProg = (q) => Math.min(q.v, (G.S.stats[q.st] || 0) - q.base);

  /* ---------- Récompense quotidienne ---------- */
  G.dailyAvailable = () => G.S.daily.last !== G.today();
  G.claimDaily = function () {
    if (!G.dailyAvailable()) return null;
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yest = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    G.S.daily.streak = (G.S.daily.last === yest) ? G.S.daily.streak + 1 : 1;
    G.S.daily.last = G.today();
    const idx = (G.S.daily.streak - 1) % 7, r = G.DAILY_REWARDS[idx];
    G.S.gems += r.gems || 0; G.S.poils += r.poils || 0;
    let itemId = null;
    if (r.item) { itemId = G.randomItemOfRarity(r.item); G.giveItem(itemId); }
    G.save();
    return { idx, r, itemId };
  };

  /* ---------- Inventaire ---------- */
  G.giveItem = function (id) { const iid = G.S.nextIid++; G.S.inv.push({ iid, id }); G.save(); return iid; };
  G.randomItemOfRarity = function (r) {
    const ids = Object.keys(G.ITEMS).filter(k => G.ITEMS[k].r === r);
    return G.pick(ids.length ? ids : Object.keys(G.ITEMS));
  };
  G.rollItem = function (bonus = 0) {
    bonus = G.clamp(bonus, 0, 2);
    const r = G.wpick({ C: Math.max(4, 50 - bonus * 20), R: 32, E: 13 + bonus * 10, L: 4.5 + bonus * 7, M: 0.5 + bonus * 2 });
    return G.randomItemOfRarity(r);
  };
  G.itemOwner = function (iid) { for (const sid in G.S.coll) if (G.S.coll[sid].item === iid) return sid; return null; };

  /* ---------- Collection ---------- */
  G.formKey = (sid, stage) => sid + '_' + (stage || 0);
  G.markSeen = function (sid, stage) { G.S.dex.seen[G.formKey(sid, stage)] = 1; };
  // Ajoute une créature à la collection. Retourne {isNew, star, entry}
  G.addCreature = function (sid, opts = {}) {
    const sp = G.SPECIES[sid]; if (!sp) return null;
    let e = G.S.coll[sid], isNew = false, star = false;
    const shiny = opts.shiny !== undefined ? opts.shiny : G.chance(1 / 60);
    if (!e) {
      isNew = true;
      e = G.S.coll[sid] = { lvl: opts.lvl || 1, xp: 0, stage: 0, stars: 1, nature: G.ri(0, G.NATURES.length - 1), shiny: !!shiny, item: null, perks: [], got: Date.now() };
    } else {
      if (e.stars < 5) { e.stars++; star = true; } else { G.S.poils += 15; }
      if (shiny && !e.shiny) e.shiny = true;
    }
    if (shiny) { G.S.dex.shiny[sid] = 1; G.stat('shinies'); }
    G.S.dex.caught[G.formKey(sid, e.stage)] = 1; G.markSeen(sid, e.stage);
    G.checkAch(); G.save();
    return { isNew, star, entry: e, shiny };
  };
  G.formName = (sid, stage) => { const sp = G.SPECIES[sid]; const e = G.S && G.S.coll[sid]; if (e && e.sf && G.SECRET_FORMS && G.SECRET_FORMS[sid] && stage === e.stage) return G.SECRET_FORMS[sid].n; if (!stage || !sp.evo || !sp.evo[stage - 1]) return sp.n; return sp.evo[stage - 1].n; };
  G.maxStage = (sid) => (G.SPECIES[sid].evo || []).length;
  G.EVO_LEVELS = [10, 20];
  G.EVO_COST = [40, 120];
  G.xpNeed = (lvl) => Math.floor(25 * Math.pow(lvl, 1.45) * (lvl > 30 ? 1 + (lvl - 30) * 0.12 : 1));
  G.MAX_LVL = 30;
  // Gagne de l'XP — retourne liste d'événements (niveaux gagnés)
  G.gainXp = function (sid, amount) {
    const e = G.S.coll[sid]; if (!e) return 0;
    let ups = 0;
    if (e.lvl >= G.MAX_LVL) return 0;
    e.xp += Math.round(amount);
    while (e.lvl < G.MAX_LVL && e.xp >= G.xpNeed(e.lvl)) { e.xp -= G.xpNeed(e.lvl); e.lvl++; ups++; }
    if (e.lvl >= G.MAX_LVL) e.xp = 0;
    G.statMax('maxLvl', e.lvl);
    return ups;
  };
  G.pendingPerk = function (sid) {
    const e = G.S.coll[sid]; if (!e) return -1;
    for (let i = 0; i < G.PERK_LEVELS.length; i++) if (e.lvl >= G.PERK_LEVELS[i] && !e.perks[i]) return i;
    return -1;
  };
  G.perkChoices = function (sid, idx) {
    const e = G.S.coll[sid];
    const rng = G.seeded(G.hash(sid + ':' + idx + ':' + (G.S.created || 1) + ':' + ((e && e.reroll) || 0)));
    const keys = Object.keys(G.PERKS).filter(k => !(e && e.perks.includes(k))), out = [];
    while (out.length < 3) { const k = keys[Math.floor(rng() * keys.length)]; if (!out.includes(k)) out.push(k); }
    return out;
  };
  G.canEvolve = function (sid) {
    const e = G.S.coll[sid]; if (!e) return false;
    if (e.stage >= G.maxStage(sid)) return false;
    return e.lvl >= G.EVO_LEVELS[e.stage];
  };

  /* ---------- Cosmétiques ---------- */
  G.unlockCos = function (key) {
    if (G.S.cosOwned[key]) return false;
    G.S.cosOwned[key] = 1; G.stat('cosmetics'); G.save(); return true;
  };

  /* ---------- Toasts ---------- */
  G.toast = function (html, kind = '') {
    let box = G.$('#toasts'); if (!box) return;
    const el = G.h(`<div class="toast ${kind}">${html}</div>`);
    box.appendChild(el);
    setTimeout(() => el.classList.add('out'), 2600);
    setTimeout(() => el.remove(), 3100);
  };
})(window.G);
