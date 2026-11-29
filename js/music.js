/* =========================================================
   SLIPLAND V9 — Bande-son originale, générée en direct (Web Audio, aucun fichier externe)
   3 morceaux en boucle : accueil/menus, combat, boss — fondu enchaîné entre eux.
   Volumes : général, musique, effets (Réglages). La musique peut être coupée.
   ========================================================= */
(function (G) {
  'use strict';
  const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12); // numéro MIDI -> Hz
  // accords (MIDI) et motifs : 16 doubles-croches par mesure, 4 mesures par boucle
  const TRACKS = {
    lobby: { bpm: 104, chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], lead: [0, -1, 2, -1, 1, -1, 2, 1, 0, -1, 2, -1, 3, 2, 1, -1], leadOct: 12, wave: 'triangle', bass: [0, -1, -1, -1, 0, -1, -1, -1, 0, -1, -1, 0, -1, -1, 0, -1], kick: [0, 8], snare: [4, 12], hat: 2, leadVol: 0.05, swing: 0.04 },
    battle: { bpm: 140, chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], lead: [0, 1, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, -1, 3, 2], leadOct: 12, wave: 'square', bass: [0, -1, 0, -1, 0, -1, 0, 0, 0, -1, 0, -1, 0, -1, 0, 0], kick: [0, 4, 8, 12], snare: [4, 12], hat: 1, leadVol: 0.035, swing: 0 },
    boss: { bpm: 152, chords: [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]], lead: [0, -1, 2, 0, -1, 2, 3, -1, 2, 1, -1, 0, 3, 2, 1, 0], leadOct: 12, wave: 'sawtooth', bass: [0, 0, -1, 0, 0, -1, 0, 0, 0, 0, -1, 0, 0, -1, 0, 0], kick: [0, 3, 6, 8, 11, 14], snare: [4, 12], hat: 1, leadVol: 0.028, swing: 0, tom: [14, 15] },
  };
  let cur = null, timer = null, step = 0, next = 0, gain = null, wanted = null;
  const ctx = () => G.actx && G.actx();
  function out() { const b = G.audioBus && G.audioBus(); return b ? b.music : null; }
  function voice(a, freq, t, dur, type, vol, dst) {
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dst); o.start(t); o.stop(t + dur + 0.02);
  }
  let noiseBuf = null;
  function hit(a, t, dur, vol, dst, hp) {
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 0.5, a.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dst); s.start(t); s.stop(t + dur + 0.02);
  }
  function kick(a, t, dst, vol = 0.22) { const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(dst); o.start(t); o.stop(t + 0.22); }
  function schedule() {
    const a = ctx(); if (!a || !cur || !gain) return;
    const T = TRACKS[cur], sixteenth = 60 / T.bpm / 4;
    while (next < a.currentTime + 0.25) {
      const bar = Math.floor(step / 16) % T.chords.length, s16 = step % 16, ch = T.chords[bar];
      const t = next + (s16 % 2 ? T.swing : 0);
      const li = T.lead[s16];
      if (li >= 0) voice(a, NOTE(ch[li % 3] + T.leadOct + (li === 3 ? 12 : 0)), t, sixteenth * 1.6, T.wave, T.leadVol, gain);
      if (T.bass[s16] >= 0) voice(a, NOTE(ch[0] - 12), t, sixteenth * 1.8, 'triangle', 0.09, gain);
      if (s16 === 0) ch.forEach(n => voice(a, NOTE(n), t, sixteenth * 15, 'sine', 0.018, gain)); // nappe douce
      if (T.kick.includes(s16)) kick(a, t, gain);
      if (T.snare.includes(s16)) hit(a, t, 0.14, 0.07, gain, 1200);
      if (s16 % T.hat === 0) hit(a, t, 0.035, 0.025, gain, 6000);
      if (T.tom && T.tom.includes(s16) && bar === 3) voice(a, 110 - s16 * 3, t, 0.15, 'sine', 0.12, gain);
      next += sixteenth; step++;
    }
  }
  G.music = {
    TRACKS: Object.keys(TRACKS),
    current: () => cur,
    play(name) {
      wanted = name;
      const st = (G.S && G.S.settings) || {};
      if (st.music === 0) { this.stop(); return; }
      const a = ctx(), dst = out(); if (!a || !dst) return;
      if (cur === name && gain) return;
      // fondu enchaîné : l'ancien morceau s'éteint en 0,6 s, le nouveau monte en 0,8 s
      if (gain) { const old = gain; old.gain.cancelScheduledValues(a.currentTime); old.gain.setValueAtTime(old.gain.value, a.currentTime); old.gain.linearRampToValueAtTime(0.0001, a.currentTime + 0.6); setTimeout(() => { try { old.disconnect(); } catch (e) { } }, 800); }
      gain = a.createGain(); gain.gain.setValueAtTime(0.0001, a.currentTime); gain.gain.linearRampToValueAtTime(1, a.currentTime + 0.8); gain.connect(dst);
      cur = name; step = 0; next = a.currentTime + 0.05;
      clearInterval(timer); timer = setInterval(schedule, 60); schedule();
    },
    stop() { const a = ctx(); clearInterval(timer); timer = null; if (gain && a) { const old = gain; old.gain.linearRampToValueAtTime(0.0001, a.currentTime + 0.4); setTimeout(() => { try { old.disconnect(); } catch (e) { } }, 600); } gain = null; cur = null; },
    refresh() { G.audioBus && G.audioBus(); const st = (G.S && G.S.settings) || {}; if (st.music === 0) this.stop(); else if (wanted) this.play(wanted); },
  };
  // musique d'accueil au premier geste (les navigateurs bloquent le son avant)
  const first = () => { document.removeEventListener('pointerdown', first, true); if (!G.music.current()) G.music.play(G.BATTLE && !G.BATTLE.over ? 'battle' : 'lobby'); };
  document.addEventListener('pointerdown', first, true);
  // combats : musique de combat ou de boss, puis retour à l'accueil
  const _sb = G.startBattle;
  G.startBattle = function (opt) {
    const boss = (opt.enemies || []).some(e => e.isBoss);
    if (G.music.current()) G.music.play(boss ? 'boss' : 'battle'); else wanted = boss ? 'boss' : 'battle';
    const p = _sb.call(this, opt);
    p.then(() => { if (G.music.current()) G.music.play('lobby'); else wanted = 'lobby'; });
    return p;
  };
})(window.G);
