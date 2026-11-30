/* =========================================================
   SLIPLAND V11 — Musique et effets sonores originaux (Web Audio, tout est synthétisé en direct : aucun fichier,
   donc aucun problème de droits). 6 ambiances : accueil, menus, combat, boss, évolution, récompense.
   Boucles calées sur la mesure (bouclage propre), fondus enchaînés, « ducking » de la musique pendant les jingles,
   limitation des sons superposés.
   ========================================================= */
(function (G) {
  'use strict';
  const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const ctx = () => G.actx && G.actx();
  const bus = () => G.audioBus && G.audioBus();

  /* ---------- morceaux : accords (MIDI), mélodie en croches (8 par mesure), basse, batterie (16 pas) ---------- */
  const _ = null;
  const TR = {
    // accueil : sautillant, joyeux (fa majeur), un peu « fanfare de village »
    lobby: { bpm: 112, swing: .06, lead: { w: 'square', f: 2400, v: .032 }, pad: .016, bassW: 'triangle', arp: false,
      ch: [[65, 69, 72], [62, 65, 69], [58, 62, 65], [60, 64, 67], [65, 69, 72], [62, 65, 69], [58, 62, 67], [60, 64, 67]],
      mel: [[77, _, 76, 77, 79, _, 77, _], [74, _, 72, 74, 77, _, _, _], [70, 72, 74, _, 77, 76, 74, _], [72, _, _, 74, 76, _, 79, _], [81, _, 79, 77, 79, _, 77, _], [74, 77, 76, 74, 72, _, _, _], [70, _, 74, _, 79, 77, 76, 74], [72, _, 76, _, 77, _, _, _]],
      bass: [1, 0, 5, 0, 8, 0, 5, 0], kick: [0, 8], snare: [4, 12], hat: [2, 6, 10, 14], clap: [] },
    // menus : plus calme et aéré, marimba et arpèges (do majeur)
    menu: { bpm: 96, swing: .04, lead: { w: 'triangle', f: 3000, v: .04 }, pad: .02, bassW: 'sine', arp: true,
      ch: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]],
      mel: [[_, 76, _, 79, _, 76, 74, _], [_, 72, _, 76, _, 74, 72, _], [_, 69, _, 72, _, 76, 77, _], [79, _, 77, _, 74, _, _, _]],
      bass: [1, 0, 0, 5, 0, 0, 1, 0], kick: [0], snare: [8], hat: [4, 12], clap: [] },
    // combat : énergique (la mineur), basse en croches, lead carré
    battle: { bpm: 146, swing: 0, lead: { w: 'square', f: 2600, v: .03 }, pad: .012, bassW: 'sawtooth', arp: false,
      ch: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]],
      mel: [[69, 72, 76, 72, 74, 72, 69, _], [65, 69, 72, 69, 72, _, 74, 76], [72, _, 71, 72, 74, 76, 79, _], [74, _, 71, _, 67, 71, 74, _], [81, _, 79, 76, 79, 76, 72, _], [77, 76, 74, 72, 74, _, 69, _], [74, 77, 81, 77, 76, 74, 72, 74], [76, _, 80, _, 83, _, _, _]],
      bass: [1, 1, 8, 1, 1, 1, 8, 5], kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [12] },
    // boss : sombre et lourd (ré mineur), dents de scie, toms
    boss: { bpm: 158, swing: 0, lead: { w: 'sawtooth', f: 1800, v: .026 }, pad: .02, bassW: 'sawtooth', arp: false, tom: true,
      ch: [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]],
      mel: [[74, _, 74, 77, 76, _, 74, 72], [70, _, 74, _, 77, 79, 77, _], [67, 70, 74, 70, 79, _, 77, 74], [73, _, 76, _, 79, 81, 82, _]],
      bass: [1, 1, 1, 8, 1, 1, 5, 1], kick: [0, 3, 6, 8, 11, 14], snare: [4, 12], hat: [2, 6, 10, 14], clap: [] },
    // évolution : magique et ascendant (mi bémol), cloches et nappe qui enfle
    evolve: { bpm: 120, swing: 0, lead: { w: 'sine', f: 6000, v: .05 }, pad: .03, bassW: 'sine', arp: true, bell: true,
      ch: [[63, 67, 70, 74], [65, 68, 72, 75], [68, 72, 75, 79], [70, 74, 77, 80]],
      mel: [[75, _, 79, _, 82, _, 87, _], [77, _, 80, _, 84, _, 89, _], [80, _, 84, _, 87, _, 91, _], [82, 84, 86, 87, 89, 91, 94, _]],
      bass: [1, 0, 0, 0, 5, 0, 0, 0], kick: [0, 8], snare: [], hat: [4, 12], clap: [] },
    // récompense : courte boucle triomphale (sol majeur)
    reward: { bpm: 128, swing: .03, lead: { w: 'square', f: 3200, v: .034 }, pad: .02, bassW: 'triangle', arp: true,
      ch: [[67, 71, 74], [64, 67, 71], [60, 64, 67], [62, 66, 69]],
      mel: [[79, _, 83, _, 86, _, 83, 86], [88, _, 86, _, 83, _, 79, _], [76, 79, 84, _, 88, _, 84, _], [86, _, 85, 86, 90, _, _, _]],
      bass: [1, 0, 5, 0, 8, 0, 5, 0], kick: [0, 8], snare: [4, 12], hat: [2, 6, 10, 14], clap: [4, 12] },
  };

  /* ---------- instruments ---------- */
  let fx = null, noiseBuf = null;
  function fxChain(a) {
    if (fx && fx.a === a) return fx;
    const d = a.createDelay(1), fb = a.createGain(), wet = a.createGain(), lp = a.createBiquadFilter();
    d.delayTime.value = 0.28; fb.gain.value = 0.28; wet.gain.value = 0.16; lp.type = 'lowpass'; lp.frequency.value = 2600;
    d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(wet);
    const b = bus(); if (b) wet.connect(b.music);
    fx = { a, send: d }; return fx;
  }
  function osc(a, f, t, dur, w, v, dst, cutoff, send) {
    const o = a.createOscillator(), g = a.createGain(); o.type = w; o.frequency.setValueAtTime(f, t);
    let node = o;
    if (cutoff) { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(cutoff, t); lp.Q.value = 1.2; o.connect(lp); node = lp; }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(v * 0.6, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    node.connect(g); g.connect(dst); if (send) g.connect(send);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function nz(a, t, dur, v, dst, type = 'highpass', f = 1000) {
    if (!noiseBuf || noiseBuf.sampleRate !== a.sampleRate) { noiseBuf = a.createBuffer(1, a.sampleRate * 0.6, a.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = a.createBufferSource(), g = a.createGain(), fl = a.createBiquadFilter();
    s.buffer = noiseBuf; fl.type = type; fl.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(dst); s.start(t); s.stop(t + dur + 0.02);
  }
  function kick(a, t, dst, v = 0.24) { const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.13); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g); g.connect(dst); o.start(t); o.stop(t + 0.24); }
  function bell(a, f, t, v, dst, send) { osc(a, f, t, 1.2, 'sine', v, dst, 0, send); osc(a, f * 2.76, t, 0.5, 'sine', v * 0.3, dst, 0, send); }

  /* ---------- séquenceur ---------- */
  let cur = null, gain = null, timer = null, step = 0, next = 0, wanted = null;
  function schedule() {
    const a = ctx(); if (!a || !cur || !gain) return;
    const T = TR[cur], s16 = 60 / T.bpm / 4, F = fxChain(a);
    while (next < a.currentTime + 0.3) {
      const nb = T.ch.length, bar = Math.floor(step / 16) % nb, k = step % 16, ch = T.ch[bar], t = next + (k % 2 ? T.swing * s16 * 2 : 0);
      // mélodie (croches)
      if (k % 2 === 0) { const m = T.mel[bar % T.mel.length][k / 2]; if (m) { if (T.bell) bell(a, N(m), t, T.lead.v, gain, F.send); else osc(a, N(m), t, s16 * 3.2, T.lead.w, T.lead.v, gain, T.lead.f, F.send); } }
      // arpège
      if (T.arp && k % 2 === 1) osc(a, N(ch[(k >> 1) % ch.length] + 12), t, s16 * 1.6, 'triangle', 0.016, gain, 3500, F.send);
      // basse
      if (k % 2 === 0) { const b = T.bass[k / 2]; if (b) osc(a, N(ch[0] - 24 + (b === 5 ? 7 : b === 8 ? 12 : 0)), t, s16 * 1.8, T.bassW, 0.085, gain, T.bassW === 'sawtooth' ? 700 : 0); }
      // nappe
      if (k === 0) ch.forEach(n => osc(a, N(n), t, s16 * 15.5, 'triangle', T.pad, gain, 1600));
      // batterie
      if (T.kick.includes(k)) kick(a, t, gain);
      if (T.snare.includes(k)) { nz(a, t, 0.16, 0.08, gain, 'bandpass', 1800); osc(a, 190, t, 0.09, 'triangle', 0.05, gain); }
      if (T.clap.includes(k)) nz(a, t + 0.01, 0.1, 0.05, gain, 'bandpass', 1200);
      if (T.hat.includes(k)) nz(a, t, 0.04, 0.03, gain, 'highpass', 7000);
      if (T.tom && bar === nb - 1 && k >= 12) osc(a, 160 - (k - 12) * 18, t, 0.18, 'sine', 0.12, gain);
      next += s16; step++;
    }
  }
  const inBattle = () => G.BATTLE && !G.BATTLE.over;
  G.music = {
    TRACKS: Object.keys(TR),
    current: () => cur,
    wanted: () => wanted,
    play(name) {
      if (!TR[name]) return;
      // pas de musique d'accueil/menu par-dessus un combat en cours
      if ((name === 'lobby' || name === 'menu') && inBattle()) return;
      wanted = name;
      const st = (G.S && G.S.settings) || {};
      if (st.music === 0 || st.sound === 0 && st.muteAll) { this.stop(); wanted = name; return; }
      const a = ctx(), b = bus(); if (!a || !b) return;
      if (cur === name && gain) return;
      if (gain) { const old = gain; old.gain.cancelScheduledValues(a.currentTime); old.gain.setValueAtTime(Math.max(0.0001, old.gain.value), a.currentTime); old.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.7); setTimeout(() => { try { old.disconnect(); } catch (e) { } }, 900); }
      gain = a.createGain(); gain.gain.setValueAtTime(0.0001, a.currentTime); gain.gain.exponentialRampToValueAtTime(1, a.currentTime + 0.9); gain.connect(b.music);
      cur = name; step = 0; next = a.currentTime + 0.06;
      clearInterval(timer); timer = setInterval(schedule, 70); schedule();
    },
    stop() { const a = ctx(); clearInterval(timer); timer = null; if (gain && a) { const old = gain; old.gain.cancelScheduledValues(a.currentTime); old.gain.setValueAtTime(Math.max(0.0001, old.gain.value), a.currentTime); old.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.5); setTimeout(() => { try { old.disconnect(); } catch (e) { } }, 700); } gain = null; cur = null; },
    refresh() { bus(); const st = (G.S && G.S.settings) || {}; if (st.music === 0) { const w = wanted; this.stop(); wanted = w; } else if (wanted) this.play(wanted); },
    // la musique baisse pendant un jingle, puis remonte
    duck(ms = 1400) { const a = ctx(); if (!a || !gain) return; const g = gain.gain, t = a.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.linearRampToValueAtTime(0.3, t + 0.08); g.linearRampToValueAtTime(1, t + ms / 1000 + 0.5); },
  };
  // musique au premier geste (les navigateurs bloquent le son avant)
  const first = () => { document.removeEventListener('pointerdown', first, true); if (!G.music.current()) G.music.play(wanted || (inBattle() ? 'battle' : 'lobby')); };
  document.addEventListener('pointerdown', first, true);

  // ambiance selon l'écran : accueil = lobby, autres menus = menu
  const _page = G.page;
  G.page = function (cls) {
    const el = _page.apply(this, arguments);
    const name = /\bhome3\b/.test(cls) ? 'lobby' : 'menu';
    if (G.music.current()) G.music.play(name); else wanted = name;
    return el;
  };
  // retour d'un combat : pas de bascule vers l'accueil si un autre combat s'enchaîne aussitôt
  const _sb = G.startBattle;
  G.startBattle = function (opt) {
    const boss = (opt.enemies || []).some(e => e.isBoss);
    const p = _sb.apply(this, arguments);
    if (G.music.current()) G.music.play(boss ? 'boss' : 'battle'); else wanted = boss ? 'boss' : 'battle';
    return p;
  };

  /* ================== EFFETS SONORES ================== */
  const last = {}; let live = 0;
  function S(name, fn, gap = 35) {
    const a = ctx(), b = bus(); if (!a || !b) return;
    const now = performance.now(); if (last[name] && now - last[name] < gap) return; last[name] = now;   // pas de mitraillage du même son
    if (live > 14) return; live++; setTimeout(() => live--, 400);                                     // pas plus de 14 sons à la fois
    fn(a, a.currentTime, b.sfx);
  }
  const SFX = {
    click: (a, t, d) => { osc(a, 880, t, 0.05, 'triangle', 0.07, d); osc(a, 1320, t + 0.012, 0.05, 'sine', 0.04, d); },
    swipe: (a, t, d) => { nz(a, t, 0.18, 0.05, d, 'bandpass', 1400); osc(a, 500, t, 0.12, 'sine', 0.025, d); },
    nav: (a, t, d) => { osc(a, 660, t, 0.06, 'triangle', 0.05, d); osc(a, 990, t + 0.05, 0.08, 'triangle', 0.05, d); },
    tick: (a, t, d) => { osc(a, 1600 + Math.random() * 600, t, 0.05, 'sine', 0.05, d); },
    hit: (a, t, d) => { nz(a, t, 0.1, 0.13, d, 'lowpass', 1800); osc(a, 160, t, 0.12, 'square', 0.06, d, 900); },
    impact: (a, t, d) => { nz(a, t, 0.09, 0.14, d, 'lowpass', 1200); kick(a, t, d, 0.2); },
    crit: (a, t, d) => { nz(a, t, 0.16, 0.16, d, 'lowpass', 2600); kick(a, t, d, 0.22); osc(a, 1400, t + 0.02, 0.12, 'square', 0.05, d, 3000); osc(a, 2100, t + 0.07, 0.15, 'triangle', 0.05, d); },
    magic: (a, t, d) => { [0, 4, 7, 12].forEach((s, i) => osc(a, N(76 + s), t + i * 0.04, 0.22, 'sine', 0.05, d)); nz(a, t, 0.25, 0.03, d, 'highpass', 5000); },
    skill: (a, t, d) => { osc(a, 420, t, 0.18, 'sawtooth', 0.04, d, 1800); osc(a, 840, t + 0.05, 0.15, 'triangle', 0.04, d); },
    heal: (a, t, d) => { [72, 76, 79, 84].forEach((m, i) => bell(a, N(m), t + i * 0.07, 0.035, d)); },
    buff: (a, t, d) => { [67, 71, 74].forEach((m, i) => osc(a, N(m), t + i * 0.05, 0.2, 'triangle', 0.05, d)); },
    shield: (a, t, d) => { osc(a, 900, t, 0.2, 'sine', 0.06, d); osc(a, 1350, t + 0.03, 0.25, 'sine', 0.03, d); },
    miss: (a, t, d) => { nz(a, t, 0.2, 0.05, d, 'bandpass', 900); },
    boing: (a, t, d) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(520, t + 0.18); o.frequency.exponentialRampToValueAtTime(260, t + 0.35); g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38); o.connect(g); g.connect(d); o.start(t); o.stop(t + 0.4); },
    death: (a, t, d) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.6); g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62); o.connect(g); g.connect(d); o.start(t); o.stop(t + 0.65); },
    coin: (a, t, d) => { osc(a, 1319, t, 0.07, 'square', 0.04, d, 4000); osc(a, 1760, t + 0.06, 0.18, 'square', 0.04, d, 4000); },
    level: (a, t, d) => { [69, 73, 76, 81].forEach((m, i) => osc(a, N(m), t + i * 0.065, 0.14, 'triangle', 0.06, d)); },
    win: (a, t, d) => { [72, 76, 79, 84].forEach((m, i) => osc(a, N(m), t + i * 0.1, 0.2, 'square', 0.045, d, 3500)); osc(a, N(84), t + 0.42, 0.6, 'triangle', 0.06, d); kick(a, t + 0.42, d, 0.15); G.music.duck(900); },
    lose: (a, t, d) => { [67, 63, 60, 55].forEach((m, i) => osc(a, N(m), t + i * 0.18, 0.3, 'sawtooth', 0.04, d, 1400)); G.music.duck(1000); },
    rare: (a, t, d) => { [72, 79, 84, 88, 91, 96].forEach((m, i) => bell(a, N(m), t + i * 0.07, 0.045, d)); nz(a, t, 0.6, 0.025, d, 'highpass', 6000); G.music.duck(1400); },
    item: (a, t, d) => { [76, 81, 85].forEach((m, i) => bell(a, N(m), t + i * 0.06, 0.04, d)); },
    newzob: (a, t, d) => { [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => osc(a, N(m), t + i * 0.07, 0.25, 'square', 0.035, d, 3000)); kick(a, t + 0.5, d); [84, 88, 91].forEach((m, i) => bell(a, N(m), t + 0.55 + i * 0.05, 0.05, d)); G.music.duck(1800); },
    boss: (a, t, d) => { osc(a, 70, t, 1.1, 'sawtooth', 0.09, d, 600); osc(a, 104, t + 0.15, 1.0, 'square', 0.04, d, 500); nz(a, t, 0.7, 0.06, d, 'lowpass', 400); kick(a, t, d, 0.3); },
    swoosh: (a, t, d) => { nz(a, t, 0.18, 0.06, d, 'bandpass', 2200); },
    chest: (a, t, d) => { kick(a, t, d, 0.18); nz(a, t + 0.05, 0.3, 0.07, d, 'lowpass', 1600); [79, 83, 86, 91].forEach((m, i) => bell(a, N(m), t + 0.28 + i * 0.07, 0.045, d)); G.music.duck(1200); },
    // V13 : direction sonore des combats
    power: (a, t, d) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(620, t + 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; o.connect(lp); lp.connect(g); g.connect(d); o.start(t); o.stop(t + 0.65); nz(a, t + 0.05, 0.5, 0.05, d, 'bandpass', 2600); bell(a, N(88), t + 0.5, 0.04, d); G.music.duck(700); },
    special: (a, t, d) => { [79, 83, 86].forEach((m, i) => osc(a, N(m), t + i * 0.04, 0.18, 'triangle', 0.035, d)); nz(a, t, 0.25, 0.02, d, 'highpass', 6000); },
    ko: (a, t, d) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.45); g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; o.connect(lp); lp.connect(g); g.connect(d); o.start(t); o.stop(t + 0.52); kick(a, t + 0.42, d, 0.16); nz(a, t + 0.42, 0.25, 0.05, d, 'lowpass', 900); },
    evolve: (a, t, d) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(880, t + 2.2); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.04, t + 1.8); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4); const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; o.connect(lp); lp.connect(g); g.connect(d); o.start(t); o.stop(t + 2.5); nz(a, t + 2.1, 0.8, 0.06, d, 'highpass', 3000); [84, 88, 91, 96].forEach((m, i) => bell(a, N(m), t + 2.2 + i * 0.08, 0.05, d)); },
  };
  SFX.death = SFX.ko;   // V13 : K.O. plus marqué
  G.sfx = function (name) {
    const st = G.S && G.S.settings; if (!st || st.sound === 0) return;
    const f = SFX[name]; if (!f) return;
    try { S(name, f); } catch (e) { /* audio indisponible */ }
  };
  G.SFX_NAMES = Object.keys(SFX);

  /* ================== RÉGLAGES : couper tout le son ================== */
  const _set = G.settings3;
  if (_set) G.settings3 = function () {
    _set.apply(this, arguments);
    const v = document.querySelector('.vol9'); if (!v || v.querySelector('#sMute11')) return;
    const st = G.S.settings, muted = st.sound === 0 && st.music === 0;
    v.querySelector('h3').insertAdjacentHTML('afterend', `<label class="v9row"><span>Couper tout le son</span><button class="tog9 ${muted ? 'on' : ''}" id="sMute11"><i></i></button></label><label class="v9row"><span>Effets sonores</span><button class="tog9 ${st.sound === 0 ? '' : 'on'}" id="sSfx11"><i></i></button></label>`);
    const mu = v.querySelector('#sMute11'), sf = v.querySelector('#sSfx11'), mb = v.querySelector('#sMusic9');
    mu.onclick = () => { const on = !(st.sound === 0 && st.music === 0); st.sound = on ? 0 : 1; st.music = on ? 0 : 1; G.save(); mu.classList.toggle('on', on); sf.classList.toggle('on', !on); if (mb) mb.classList.toggle('on', !on); G.audioBus(); G.music.refresh(); if (!on) G.sfx('click'); };
    sf.onclick = () => { st.sound = st.sound === 0 ? 1 : 0; G.save(); sf.classList.toggle('on', st.sound !== 0); mu.classList.toggle('on', st.sound === 0 && st.music === 0); G.audioBus(); G.sfx('click'); };
  };

  /* ================== MOMENTS FORTS ================== */
  const _rv = G.revealCreature;
  if (_rv) G.revealCreature = function () { G.sfx('newzob'); return _rv.apply(this, arguments); };
})(window.G);
