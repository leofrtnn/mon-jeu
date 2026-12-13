import { registerScreen } from '../app';
import { ICONS, esc, stars } from '../components';
import { getState } from '../../core/state';
import { isStageUnlocked, stageStars, teamRating, clubLevelInfo } from '../../core/progression';
import { RANKING_CLUBS, STAGES } from '../../data/world';
import { playerOverall } from '../../data/players';

let tab: 'rank' | 'progress' = 'rank';

registerScreen('ranking', (ctx, route) => {
  if (route.name === 'ranking' && route.tab) tab = route.tab;
  const s = getState();
  const rating = teamRating();
  const table = [...RANKING_CLUBS.map((c) => ({ ...c, me: false })), { name: s.club.name, rating, me: true }]
    .sort((a, b) => b.rating - a.rating || (a.me ? -1 : 1));
  const myRank = table.findIndex((c) => c.me) + 1;
  const above = table[myRank - 2];

  const rankHtml = `
    <div class="card row" style="gap:14px;margin-bottom:14px;background:linear-gradient(120deg,#1b2a7a,#3a1a6e)">
      <div style="font-size:44px;font-weight:900;font-style:italic;line-height:1">#${myRank}</div>
      <div class="grow"><b>Classement mondial</b><div class="muted" style="font-size:12px;font-weight:700;margin-top:4px">${above ? `Encore <b style="color:#c6ff3d">${Math.max(1, above.rating - rating + (above.rating === rating ? 1 : 0))} pt(s)</b> de note pour dépasser ${esc(above.name)}` : 'Tu es la meilleure équipe du monde !'}</div></div>
    </div>
    ${table.map((c, i) => `<div class="rank-row ${c.me ? 'me' : ''} ${i < 3 ? `top${i + 1}` : ''}" ${c.me ? 'data-me' : ''}>
      <div class="pos">${i + 1}</div><div class="grow" style="font-weight:${c.me ? 900 : 700};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.name)}${c.me ? ' (toi)' : ''}</div><div class="rt">${c.rating}</div>
    </div>`).join('')}`;

  const best = [...s.squad].sort((a, b) => b.goals - a.goals)[0];
  const top = [...s.squad].sort((a, b) => playerOverall(b) - playerOverall(a))[0];
  const played = s.stats.wins + s.stats.draws + s.stats.losses;
  const progressHtml = `
    <div class="kpis">
      <div class="kpi"><b style="color:#c6ff3d">${s.stats.wins}</b><small>Victoires</small></div>
      <div class="kpi"><b>${s.stats.draws}</b><small>Nuls</small></div>
      <div class="kpi"><b style="color:#ff3d7f">${s.stats.losses}</b><small>Défaites</small></div>
      <div class="kpi"><b>${s.stats.goalsFor}</b><small>Buts pour</small></div>
      <div class="kpi"><b>${s.stats.goalsAgainst}</b><small>Buts contre</small></div>
      <div class="kpi"><b>${played ? Math.round((s.stats.wins / played) * 100) : 0}%</b><small>Victoires</small></div>
    </div>
    <div class="section-title">Parcours vers la légende</div>
    ${STAGES.map((st) => {
      const unlocked = isStageUnlocked(st.index);
      const ss = stageStars(st.index);
      const boss = st.opponents[st.opponents.length - 1];
      const won = (s.records[boss.id]?.wins ?? 0) > 0;
      return `<div class="trophy ${unlocked ? '' : 'off'}">
        <div class="cup" style="background:${won ? 'linear-gradient(140deg,#ffd23d,#ff9e1f)' : 'rgba(255,255,255,0.08)'};color:${won ? '#0b1026' : '#9aa6d1'}">${unlocked ? ICONS.trophy : ICONS.lock}</div>
        <div class="grow"><b>${esc(st.name)}</b><div class="bar" style="margin-top:6px"><i style="width:${(ss.stars / ss.max) * 100}%;background:linear-gradient(90deg,${st.accent},#ffd23d)"></i></div></div>
        <div style="text-align:right;font-size:12px;font-weight:900">${stars(Math.round((ss.stars / ss.max) * 3))}<div class="muted">${ss.stars}/${ss.max}</div></div>
      </div>`;
    }).join('')}
    <div class="section-title">Records du club</div>
    <div class="card">
      <div class="reward-line"><span>Niveau du club</span><b>${clubLevelInfo().level}</b></div>
      <div class="reward-line"><span>Trophées</span><b style="color:#ffd23d">${s.stats.trophies}</b></div>
      <div class="reward-line"><span>Meilleur buteur</span><b>${best && best.goals > 0 ? `${esc(best.name)} (${best.goals})` : '—'}</b></div>
      <div class="reward-line"><span>Meilleur joueur</span><b>${top ? `${esc(top.name)} (${playerOverall(top)})` : '—'}</b></div>
      <div class="reward-line"><span>Améliorations</span><b>${s.stats.upgrades}</b></div>
      <div class="reward-line"><span>Recrues</span><b>${s.stats.recruits}</b></div>
    </div>`;

  ctx.root.innerHTML = `
    <h1 class="h-title">Classement</h1>
    <div class="seg"><button class="${tab === 'rank' ? 'on' : ''}" data-t="rank">Mondial</button><button class="${tab === 'progress' ? 'on' : ''}" data-t="progress">Progression</button></div>
    ${tab === 'rank' ? rankHtml : progressHtml}`;
  ctx.root.querySelectorAll<HTMLElement>('[data-t]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.t as typeof tab; ctx.refresh(); }));
  if (tab === 'rank') {
    const me = ctx.root.querySelector('[data-me]') as HTMLElement | null;
    if (me && myRank > 6) requestAnimationFrame(() => { ctx.root.scrollTop = me.offsetTop - 200; });
  }
});
