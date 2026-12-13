import { registerScreen, go } from '../app';
import { ICONS, coinTag, crest, esc, modal, stars, contrast } from '../components';
import { getState, lineupPlayers } from '../../core/state';
import { isOpponentUnlocked, isStageUnlocked, nextOpponent, stageStars, teamRating } from '../../core/progression';
import { STAGES, getOpponent, opponentSquad } from '../../data/world';
import { playerOverall } from '../../data/players';
import { sfx } from '../../game/sound';
import { playMatch } from '../match';

registerScreen('matches', (ctx, route) => {
  const s = getState();
  const next = nextOpponent();
  ctx.root.innerHTML = `
    <h1 class="h-title">Compétitions</h1>
    ${STAGES.map((st) => {
      const unlocked = isStageUnlocked(st.index);
      const ss = stageStars(st.index);
      return `<div class="stage ${unlocked ? '' : 'locked'}" style="--ac:${st.accent};--aca:${st.accent}8c" id="stage-${st.id}">
        <div class="stage-head">
          <div style="font-size:11px;font-weight:900;letter-spacing:1.4px;color:${st.accent};text-transform:uppercase">Étape ${st.index + 1}</div>
          <h3>${esc(st.name)}</h3>
          <div class="sub">${esc(st.subtitle)} · Niveau ${st.opponents[0].rating}–${st.opponents[st.opponents.length - 1].rating}</div>
          <div class="stars">${unlocked ? `<span class="stars-line">★</span> ${ss.stars}/${ss.max}` : ICONS.lock.replace('<svg', '<svg style="width:20px;height:20px"')}</div>
        </div>
        ${st.opponents.map((op) => {
          const open = isOpponentUnlocked(op);
          const rec = s.records[op.id];
          return `<button class="opp ${open ? '' : 'locked'} ${op.id === next.id ? 'next' : ''}" data-op="${op.id}" ${open ? '' : 'disabled'}>
            ${crest(op.name, op.color, op.color2)}
            <div class="grow">
              <div class="o-name">${esc(op.name)} ${op.boss ? '<span class="chip boss-tag" style="font-size:9px;margin-left:4px">BOSS</span>' : ''}</div>
              <div class="o-sub"><span>Note ${op.rating}</span>${coinTag(op.coins, true)}${rec ? `<span>${rec.wins}V / ${rec.played}J</span>` : ''}</div>
            </div>
            ${open ? (rec ? stars(rec.stars) : '<span class="chip" style="background:#c6ff3d;color:#0b1026">Nouveau</span>') : ICONS.lock.replace('<svg', '<svg style="width:18px;height:18px;color:#9aa6d1"')}
          </button>`;
        }).join('')}
      </div>`;
    }).join('')}
  `;
  ctx.root.querySelectorAll<HTMLElement>('[data-op]').forEach((b) => b.addEventListener('click', () => { sfx.click(); openPrematch(b.dataset.op!); }));
  const focusId = route.name === 'matches' && route.focus ? route.focus : STAGES[next.stageIndex].id;
  const el = ctx.root.querySelector(`#stage-${focusId}`) as HTMLElement | null;
  if (el && next.stageIndex > 0) requestAnimationFrame(() => { ctx.root.scrollTop = el.offsetTop - 10; });
});

export function openPrematch(opId: string): void {
  const op = getOpponent(opId)!;
  const s = getState();
  const stage = STAGES[op.stageIndex];
  const mine = lineupPlayers();
  const theirs = opponentSquad(op);
  const rating = teamRating();
  const rec = s.records[op.id];
  const firstTime = s.stats.wins + s.stats.draws + s.stats.losses === 0;
  const m = modal(`
    <div style="font-size:11px;font-weight:900;letter-spacing:1.4px;color:${stage.accent};text-transform:uppercase">${esc(stage.name)}${op.boss ? ' · BOSS' : ''}</div>
    <h2 style="margin-top:4px">${esc(op.name)}</h2>
    <div class="row" style="justify-content:space-around;margin:6px 0 14px">
      <div style="text-align:center">${crest(s.club.name, s.club.color, s.club.color2, 'team-crest')}<div style="font-size:30px;font-weight:900;font-style:italic;margin-top:6px">${rating}</div></div>
      <div style="font-size:24px;font-weight:900;font-style:italic;color:#9aa6d1">VS</div>
      <div style="text-align:center">${crest(op.name, op.color, op.color2, 'team-crest')}<div style="font-size:30px;font-weight:900;font-style:italic;margin-top:6px">${op.rating}</div></div>
    </div>
    <div class="card" style="padding:10px 14px">
      ${['GK', 'DEF', 'DEF', 'MID', 'ATT'].map((pos, i) => {
        const a = mine[i], b = theirs[i];
        const oa = a ? playerOverall(a) : 0, ob = playerOverall(b);
        return `<div class="reward-line" style="font-size:13px"><span style="width:40%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${a ? esc(a.name) : '-'} <b style="color:${oa >= ob ? '#c6ff3d' : '#ff3d7f'}">${oa}</b></span><span class="chip">${pos}</span><span style="width:40%;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>${ob}</b> ${esc(b.name)}</span></div>`;
      }).join('')}
    </div>
    <div class="reward-row" style="margin-top:14px">
      <span class="chip">${coinTag(op.coins, true)} victoire</span>
      ${!rec?.wins ? `<span class="chip" style="color:#ffd23d">+${op.coins} 1re victoire</span>` : ''}
      <span class="chip" style="color:#19e3ff">+${op.xp} XP</span>
      <span class="chip">${Math.round(op.duration / 60 * 10) / 10} min</span>
    </div>
    <div class="howto">
      <span class="k" style="background:rgba(255,255,255,0.1)">Joystick</span><span>Glisse le pouce à gauche de l'écran pour courir (clavier : flèches / ZQSD)</span>
      <span class="k" style="background:#c6ff3d;color:#0b1026">TIR</span><span>Frappe au but — oriente le joystick pour viser un côté (Espace)</span>
      <span class="k" style="background:#19e3ff;color:#0b1026">PASSE</span><span>Passe au coéquipier entouré de bleu (touche E)</span>
      <span class="k" style="background:rgba(255,255,255,0.1)">Défense</span><span>TACLE pour récupérer le ballon, CHANGER pour prendre le joueur le plus proche</span>
    </div>
    ${firstTime ? '<p class="muted" style="font-size:12px;font-weight:700;margin:8px 0 0">Gagne par 1, 2 ou 3 buts d\'écart pour obtenir 1 à 3 étoiles.</p>' : ''}
    <div class="row sticky-actions"><button class="btn grow" data-close>Retour</button><button class="btn primary big grow" data-kickoff>${ICONS.play} Coup d'envoi</button></div>
  `);
  m.el.querySelector('[data-kickoff]')!.addEventListener('click', () => {
    m.close();
    playMatch(op.id);
  });
  void contrast; void go;
}
