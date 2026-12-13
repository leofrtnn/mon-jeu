import { getState, lineupPlayers } from '../core/state';
import { applyMatchResult, type RewardSummary } from '../core/progression';
import { STAGES, getOpponent, opponentSquad } from '../data/world';
import { startMatch } from '../game/launch';
import { sfx } from '../game/sound';
import { go } from './app';
import { esc, modal, coinTag, initials } from './components';
import { renderResult } from './screens/result';

let active: { pause: (v: boolean) => void; destroy: () => void } | null = null;
let pauseModal: { close: () => void } | null = null;

export function playMatch(opId: string): void {
  const op = getOpponent(opId);
  if (!op) return;
  const s = getState();
  const stage = STAGES[op.stageIndex];
  const root = document.getElementById('game-root')!;
  const app = document.getElementById('app')!;
  root.classList.add('on');
  app.style.visibility = 'hidden';
  const short = (n: string) => initials(n).slice(0, 3);

  const finish = (r: { goalsFor: number; goalsAgainst: number; scorers: string[] }, forfeit: boolean) => {
    const summary = applyMatchResult({ opponentId: op.id, goalsFor: r.goalsFor, goalsAgainst: r.goalsAgainst, scorers: r.scorers, forfeit });
    cleanup();
    showResult(opId, r.goalsFor, r.goalsAgainst, summary);
  };

  const cleanup = () => {
    document.removeEventListener('visibilitychange', onVis);
    pauseModal?.close();
    pauseModal = null;
    active?.destroy();
    active = null;
    root.classList.remove('on');
    app.style.visibility = '';
  };

  const openPause = () => {
    if (pauseModal || !active) return;
    active.pause(true);
    const m = modal(`<div class="pause-menu"><h2>Pause</h2>
      <p class="muted" style="font-weight:700;margin:0 0 6px">${esc(s.club.name)} vs ${esc(op.name)}</p>
      <div class="howto">
        <span class="k" style="background:#c6ff3d;color:#0b1026">TIR</span><span>Avec le ballon : frappe. Sans : tacle.</span>
        <span class="k" style="background:#19e3ff;color:#0b1026">PASSE</span><span>Avec le ballon : passe. Sans : changer de joueur.</span>
      </div>
      <button class="btn primary big block" data-resume>Reprendre</button>
      <button class="btn block" data-quit style="color:#ff3d7f">Abandonner (défaite)</button></div>`, { center: true, dismissable: false });
    pauseModal = m;
    m.el.querySelector('[data-resume]')!.addEventListener('click', () => { m.close(); pauseModal = null; active?.pause(false); });
    m.el.querySelector('[data-quit]')!.addEventListener('click', () => {
      m.close(); pauseModal = null;
      finish({ goalsFor: 0, goalsAgainst: 3, scorers: [] }, true);
    });
  };

  const onVis = () => { if (document.hidden) openPause(); };
  document.addEventListener('visibilitychange', onVis);

  active = startMatch(root, {
    home: { name: s.club.name, short: short(s.club.name), color: s.club.color, color2: s.club.color2, players: lineupPlayers() },
    away: { name: op.name, short: short(op.name), color: op.color, color2: op.color2, players: opponentSquad(op) },
    pitch: stage.pitch,
    // ?fast in the URL shortens matches (handy for testing).
    duration: new URLSearchParams(location.search).has('fast') ? 20 : op.duration,
    stageIndex: op.stageIndex,
    vibration: s.settings.vibration,
    onEnd: (r) => finish(r, false),
    onPause: openPause,
  });
}

function showResult(opId: string, gf: number, ga: number, summary: RewardSummary): void {
  go({ name: 'home' }, false);
  renderResult(opId, gf, ga, summary);
  if (summary.outcome === 'win') sfx.win(); else if (summary.outcome === 'loss') sfx.lose();
  void coinTag;
}
