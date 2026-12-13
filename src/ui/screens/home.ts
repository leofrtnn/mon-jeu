import { registerScreen } from '../app';
import { ICONS, coinTag, crest, esc, toast } from '../components';
import { getState, lineupPlayers } from '../../core/state';
import {
  claimDaily, claimMission, dailyAmount, dailyAvailable, nextOpponent, teamRating, visibleMissions, PACKS, currentStageIndex, MAX_SQUAD,
} from '../../core/progression';
import { STAGES } from '../../data/world';
import { playerOverall } from '../../data/players';
import { sfx } from '../../game/sound';
import { openPrematch } from './matches';

registerScreen('home', (ctx) => {
  const s = getState();
  const op = nextOpponent();
  const stage = STAGES[op.stageIndex];
  const rating = teamRating();
  const tp = s.squad.reduce((a, p) => a + p.trainPoints, 0);
  const missions = visibleMissions();
  const cheapestPack = PACKS.filter((p) => currentStageIndex() >= p.stageReq).sort((a, b) => a.cost - b.cost)[0];
  const diff = rating - op.rating;
  const diffTxt = diff >= 4 ? '<span style="color:#c6ff3d">Favori</span>' : diff <= -6 ? '<span style="color:#ff3d7f">Très difficile</span>' : diff < 0 ? '<span style="color:#ffd23d">Difficile</span>' : '<span style="color:#19e3ff">Équilibré</span>';

  ctx.root.innerHTML = `
    <div class="hero" style="margin-top:6px">
      <div class="row" style="justify-content:space-between;position:relative">
        <div class="stage-tag">${esc(stage.name)} · Match ${op.index + 1}/4</div>
        ${op.boss ? '<span class="chip boss-tag">BOSS</span>' : ''}
      </div>
      <div class="vs">
        <div class="side">${crest(s.club.name, s.club.color, s.club.color2, 'team-crest')}<b>${esc(s.club.name)}</b><span class="rating-badge">${rating}</span></div>
        <div class="vs-txt">VS</div>
        <div class="side">${crest(op.name, op.color, op.color2, 'team-crest')}<b>${esc(op.name)}</b><span class="rating-badge">${op.rating}</span></div>
      </div>
      <div class="reward-row">
        <span class="chip">${coinTag(op.coins, true)}</span>
        <span class="chip" style="color:#19e3ff">+${op.xp} XP</span>
        <span class="chip">${diffTxt}</span>
      </div>
      <button class="btn primary big block" data-play>${ICONS.play} Jouer le match</button>
    </div>

    ${dailyAvailable() ? `<div class="daily">
      <div class="gift" style="color:#0b1026">${ICONS.gift}</div>
      <div class="grow"><b style="font-size:15px">Bonus quotidien</b><div class="muted" style="font-size:12px;font-weight:700;margin-top:3px">Série : jour ${Math.min(7, s.dailyStreak + 1)} · ${coinTag(dailyAmount(), true)}</div></div>
      <button class="btn gold sm" data-daily>Récupérer</button>
    </div>` : ''}

    <div class="section-title">Ton club</div>
    <div class="tiles">
      <button class="tile" data-go="team">
        <div class="ico" style="background:rgba(25,227,255,0.15);color:#19e3ff">${ICONS.team}</div>
        <div><b>Mon équipe</b><br><small>Note d'équipe ${rating} · ${s.squad.length}/${MAX_SQUAD} joueurs</small></div>
      </button>
      <button class="tile" data-go="training">
        <div class="ico" style="background:rgba(198,255,61,0.15);color:#c6ff3d">${ICONS.train}</div>
        ${tp > 0 ? `<span class="chip badge" style="background:#c6ff3d;color:#0b1026">${tp} pts</span>` : ''}
        <div><b>Entraînement</b><br><small>${tp > 0 ? `${tp} point${tp > 1 ? 's' : ''} à attribuer` : 'Améliore tes joueurs'}</small></div>
      </button>
      <button class="tile" data-go="recruit">
        <div class="ico" style="background:rgba(255,122,61,0.15);color:#ff7a3d">${ICONS.recruit}</div>
        <div><b>Recrutement</b><br><small>Mercato &amp; recruteurs · dès ${cheapestPack ? cheapestPack.cost : 0}</small></div>
      </button>
      <button class="tile" data-go="matches">
        <div class="ico" style="background:rgba(143,123,255,0.18);color:#8f7bff">${ICONS.trophy}</div>
        <div><b>Compétitions</b><br><small>${esc(stage.name)}</small></div>
      </button>
    </div>

    <div class="section-title">Objectifs <span>${missions.filter((m) => m.progress >= m.goal).length} prêt(s)</span></div>
    ${missions.map((m) => {
      const done = m.progress >= m.goal;
      return `<div class="mission ${done ? 'done' : ''}">
        <div class="grow">
          <div class="row" style="justify-content:space-between"><div class="m-label">${m.label}</div><span class="m-prog">${m.progress}/${m.goal}</span></div>
          <div class="bar"><i style="width:${(m.progress / m.goal) * 100}%"></i></div>
        </div>
        ${done ? `<button class="btn primary sm" data-claim="${m.id}">${coinTag(m.reward, true)}</button>` : `<span class="chip" style="opacity:0.8">${coinTag(m.reward, true)}</span>`}
      </div>`;
    }).join('') || '<div class="empty">Tous les objectifs sont accomplis. Légendaire !</div>'}

    <div class="section-title">Onze de départ</div>
    <div class="card" style="display:flex;gap:6px;justify-content:space-between;padding:12px" data-go="team">
      ${lineupPlayers().map((p) => `<div style="text-align:center;flex:1;min-width:0"><div class="muted" style="font-size:10px;font-weight:900">${p.pos}</div><div style="font-size:22px;font-weight:900;font-style:italic">${playerOverall(p)}</div><div style="font-size:10.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name.split(' ')[1] ?? p.name)}</div></div>`).join('')}
    </div>
  `;

  ctx.root.querySelector('[data-play]')!.addEventListener('click', () => { sfx.click(); openPrematch(op.id); });
  ctx.root.querySelectorAll<HTMLElement>('[data-go]').forEach((b) => b.addEventListener('click', () => {
    sfx.click();
    ctx.go({ name: b.dataset.go } as never);
  }));
  ctx.root.querySelector('[data-daily]')?.addEventListener('click', () => {
    const n = claimDaily();
    if (n) { sfx.coin(); toast(`${coinTag(n)} Bonus quotidien récupéré !`, 'good'); ctx.refresh(); }
  });
  ctx.root.querySelectorAll<HTMLElement>('[data-claim]').forEach((b) => b.addEventListener('click', () => {
    const n = claimMission(b.dataset.claim!);
    if (n) { sfx.coin(); toast(`Objectif accompli ! +${n} pièces`, 'good'); ctx.refresh(); }
  }));
});
