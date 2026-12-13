import { registerScreen } from '../app';
import { ICONS, avatar, esc, toast, STAT_COLORS, coinTag } from '../components';
import { getState } from '../../core/state';
import { canUpgrade, upgradeWithCoins, upgradeWithPoint, teamRating } from '../../core/progression';
import { RARITY_INFO, STAT_LABEL, playerOverall, upgradeCost } from '../../data/players';
import { STAT_KEYS, type StatKey } from '../../core/types';
import { sfx } from '../../game/sound';

const STAT_HELP: Record<StatKey, string> = {
  speed: 'Vitesse de course et d\'accélération',
  shot: 'Puissance et précision des tirs',
  pass: 'Vitesse et précision des passes',
  defense: 'Tacles, interceptions et arrêts',
  stamina: 'Résistance à la fatigue pendant le match',
};

let selectedId: string | null = null;

registerScreen('training', (ctx, route) => {
  const s = getState();
  if (route.name === 'training' && route.id) selectedId = route.id;
  if (!selectedId || !s.squad.find((p) => p.id === selectedId)) {
    selectedId = (s.squad.find((p) => p.trainPoints > 0) ?? s.squad.find((p) => s.lineup.includes(p.id)) ?? s.squad[0]).id;
  }
  const ordered = [...s.squad].sort((a, b) => (s.lineup.includes(b.id) ? 1 : 0) - (s.lineup.includes(a.id) ? 1 : 0));

  const draw = () => {
    const st = getState();
    const p = st.squad.find((x) => x.id === selectedId)!;
    const info = RARITY_INFO[p.rarity];
    ctx.root.innerHTML = `
      <div class="row" style="margin:4px 0 6px"><button class="icon-btn" data-back>${ICONS.back}</button><h1 class="h-title" style="margin:0">Entraînement</h1></div>
      <div class="squad-strip">
        ${ordered.map((x) => `<button class="strip-item ${x.id === p.id ? 'on' : ''}" data-sel="${x.id}">
          <div class="avatar">${avatar(x)}</div>${x.trainPoints > 0 ? `<span class="tp">${x.trainPoints}</span>` : ''}
          <small>${esc(x.name.split(' ')[0])} · ${playerOverall(x)}</small></button>`).join('')}
      </div>
      <div class="card row" style="gap:14px">
        <div class="avatar" style="width:64px;height:64px;flex:none">${avatar(p)}</div>
        <div class="grow">
          <div style="font-size:18px;font-weight:900">${esc(p.name)}</div>
          <div class="muted" style="font-size:12px;font-weight:800"><span style="color:${info.color}">${info.label}</span> · ${p.pos} · Niv ${p.level} · Plafond ${info.cap}</div>
        </div>
        <div style="text-align:center"><div data-ovr style="font-size:36px;font-weight:900;font-style:italic;line-height:1">${playerOverall(p)}</div><div class="muted" style="font-size:9.5px;font-weight:900">GÉNÉRAL</div></div>
      </div>
      ${p.trainPoints > 0 ? `<div class="banner lvl">${ICONS.bolt.replace('<svg', '<svg style="width:20px;height:20px;color:#c6ff3d"')} ${p.trainPoints} point${p.trainPoints > 1 ? 's' : ''} d'entraînement gratuit${p.trainPoints > 1 ? 's' : ''} (gagnés en montant de niveau)</div>` : ''}
      <div class="section-title">Améliorer <span>Note d'équipe ${teamRating()}</span></div>
      <div class="card">
        ${STAT_KEYS.map((k) => {
          const v = p.stats[k];
          const capped = !canUpgrade(p, k);
          const cost = upgradeCost(v);
          return `<div class="stat">
            <div class="stat-head"><span>${STAT_LABEL[k]}<br><small style="margin:0">${STAT_HELP[k]}</small></span><span><b>${v}</b><small>/ ${info.cap}</small></span></div>
            <div class="sbar"><i style="width:${v}%;background:${STAT_COLORS[k]}"></i><em style="left:${info.cap}%"></em></div>
            <div class="up-row">
              ${capped ? '<button class="btn sm disabled">Plafond atteint</button>' : `
                <button class="btn sm ${st.coins >= cost ? 'cyan' : 'disabled'}" data-coin="${k}">+1 · ${coinTag(cost, true)}</button>
                ${p.trainPoints > 0 ? `<button class="btn sm primary" data-pt="${k}">+1 · Point</button>` : ''}`}
            </div>
          </div>`;
        }).join('')}
      </div>
      ${p.rarity !== 'legendary' ? `<p class="muted" style="font-size:12px;font-weight:700;text-align:center;margin-top:12px">Les joueurs plus rares ont un plafond plus élevé. Recrute-les pour viser le sommet.</p>` : ''}
    `;
    ctx.root.querySelector('[data-back]')!.addEventListener('click', () => ctx.back());
    ctx.root.querySelectorAll<HTMLElement>('[data-sel]').forEach((b) => b.addEventListener('click', () => {
      selectedId = b.dataset.sel!;
      sfx.click();
      keepScroll(draw);
    }));
    ctx.root.querySelectorAll<HTMLElement>('[data-coin]').forEach((b) => b.addEventListener('click', () => {
      const before = playerOverall(p);
      if (upgradeWithCoins(p.id, b.dataset.coin as StatKey)) {
        sfx.upgrade();
        afterUpgrade(before);
      } else { sfx.error(); toast('Pas assez de pièces', 'bad'); }
    }));
    ctx.root.querySelectorAll<HTMLElement>('[data-pt]').forEach((b) => b.addEventListener('click', () => {
      const before = playerOverall(p);
      if (upgradeWithPoint(p.id, b.dataset.pt as StatKey)) { sfx.upgrade(); afterUpgrade(before); }
    }));
  };

  const keepScroll = (fn: () => void) => {
    const top = ctx.root.scrollTop;
    const stripLeft = (ctx.root.querySelector('.squad-strip') as HTMLElement | null)?.scrollLeft ?? 0;
    fn();
    ctx.root.scrollTop = top;
    const strip = ctx.root.querySelector('.squad-strip') as HTMLElement | null;
    if (strip) strip.scrollLeft = stripLeft;
  };

  const afterUpgrade = (before: number) => {
    keepScroll(draw);
    const p = getState().squad.find((x) => x.id === selectedId)!;
    if (playerOverall(p) > before) {
      toast(`${esc(p.name)} passe à ${playerOverall(p)} de note générale !`, 'good');
      const o = ctx.root.querySelector('[data-ovr]') as HTMLElement | null;
      o?.classList.add('bump');
    }
  };

  draw();
});
