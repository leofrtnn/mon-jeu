import type { RewardSummary } from '../../core/progression';
import { nextOpponent, teamRating, TRAIN_POINTS_PER_LEVEL } from '../../core/progression';
import { getState } from '../../core/state';
import { getOpponent } from '../../data/world';
import { go } from '../app';
import { ICONS, coinTag, crest, esc } from '../components';
import { sfx } from '../../game/sound';
import { playMatch } from '../match';

export function renderResult(opId: string, gf: number, ga: number, r: RewardSummary): void {
  const op = getOpponent(opId)!;
  const s = getState();
  const next = nextOpponent();
  const label = r.outcome === 'win' ? 'Victoire' : r.outcome === 'draw' ? 'Match nul' : 'Défaite';
  const tp = s.squad.reduce((a, p) => a + p.trainPoints, 0);
  const el = document.createElement('div');
  el.className = 'result-page';
  el.innerHTML = `<div class="shell"><div class="screen no-tab fade-in">
    <div class="result-hero">
      <div class="outcome ${r.outcome}">${label}</div>
      <div class="result-score">
        ${crest(s.club.name, s.club.color, s.club.color2, 'team-crest')}
        <span class="sc">${gf}</span><span class="sc" style="color:#9aa6d1">-</span><span class="sc">${ga}</span>
        ${crest(op.name, op.color, op.color2, 'team-crest')}
      </div>
      <div class="big-stars">${[0, 1, 2].map((i) => `<span class="${i < r.stars ? 'on' : ''}" style="animation-delay:${0.3 + i * 0.25}s">★</span>`).join('')}</div>
      <div class="muted" style="font-weight:800;font-size:13px">${r.stars === 0 ? (r.outcome === 'win' ? '' : 'Gagne pour décrocher des étoiles') : r.newStars ? 'Nouveau record d\'étoiles !' : ''}</div>
    </div>

    <div class="card">
      <b style="font-size:13px;letter-spacing:1px;text-transform:uppercase" class="muted">Récompenses</b>
      ${r.coinsBreakdown.map((b) => `<div class="reward-line"><span>${b.label}</span>${coinTag(b.value, true)}</div>`).join('') || '<div class="reward-line"><span>Match abandonné</span><span>0</span></div>'}
      <div class="reward-line"><span>Expérience par joueur</span><b style="color:#19e3ff">+${r.playerXp} XP</b></div>
      <div class="reward-line"><span>Expérience du club</span><b style="color:#19e3ff">+${r.clubXp} XP</b></div>
      <div class="reward-total"><i class="coin"></i> <span data-count>0</span></div>
    </div>

    ${r.trophy ? `<div class="banner trophy">${ICONS.trophy.replace('<svg', '<svg style="width:24px;height:24px;color:#ffd23d"')} Trophée remporté : ${esc(r.trophy)} !</div>` : ''}
    ${r.unlocked ? `<div class="banner unlock">${ICONS.star.replace('<svg', '<svg style="width:22px;height:22px;color:#19e3ff"')} ${esc(r.unlocked)}</div>` : ''}
    ${r.levelUps.map((l) => `<div class="banner lvl">${ICONS.bolt.replace('<svg', '<svg style="width:20px;height:20px;color:#c6ff3d"')} ${esc(l.name)} passe niveau ${l.level} (+${TRAIN_POINTS_PER_LEVEL} pts d'entraînement)</div>`).join('')}

    <div style="margin-top:20px;display:grid;gap:10px">
      ${r.outcome === 'win' && next.id !== op.id ? `<button class="btn primary big block" data-next>${ICONS.play} Match suivant : ${esc(next.name)}</button>` : `<button class="btn primary big block" data-retry>${ICONS.play} Rejouer</button>`}
      <div class="row">
        <button class="btn grow" data-train>${ICONS.train} Entraîner${tp > 0 ? ` (${tp})` : ''}</button>
        <button class="btn grow" data-home>${ICONS.home} Accueil</button>
      </div>
      <p class="muted" style="text-align:center;font-size:12px;font-weight:700">Note de ton équipe : ${teamRating()} · Adversaire : ${op.rating}</p>
    </div>
  </div></div>`;
  document.body.appendChild(el);

  // Count-up animation of the coins
  const counter = el.querySelector('[data-count]') as HTMLElement;
  const t0 = performance.now();
  const dur = 900;
  const tick = (t: number) => {
    const k = Math.min(1, (t - t0 - 400) / dur);
    counter.textContent = `+${Math.round(Math.max(0, k) * r.coins)}`;
    if (k < 1) requestAnimationFrame(tick);
    else if (r.coins > 0) sfx.coin();
  };
  requestAnimationFrame(tick);

  const close = () => el.remove();
  el.querySelector('[data-next]')?.addEventListener('click', () => { close(); playMatch(next.id); });
  el.querySelector('[data-retry]')?.addEventListener('click', () => { close(); playMatch(op.id); });
  el.querySelector('[data-train]')!.addEventListener('click', () => { close(); go({ name: 'training' }); });
  el.querySelector('[data-home]')!.addEventListener('click', () => { close(); go({ name: 'home' }, false); });
}
