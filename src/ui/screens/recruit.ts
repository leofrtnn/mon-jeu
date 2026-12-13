import { registerScreen } from '../app';
import { ICONS, coinTag, esc, modal, playerCard, toast } from '../components';
import { getState } from '../../core/state';
import type { Player } from '../../core/types';
import {
  PACKS, currentStageIndex, recruit, MAX_SQUAD, ensureMarket, marketPrice, marketRefreshCost, refreshMarketPaid,
  buyFromMarket, MARKET_REFRESH_MS, teamRating,
} from '../../core/progression';
import { RARITY_INFO, RARITY_ORDER, POSITION_LABEL, playerOverall } from '../../data/players';
import { STAGES } from '../../data/world';
import { sfx } from '../../game/sound';

let tab: 'market' | 'packs' = 'market';
let timer = 0;

function revealModal(res: Player, color: string, onClose: () => void, onSee: () => void): void {
  const tier = RARITY_ORDER.indexOf(res.rarity);
  setTimeout(() => sfx.reveal(tier), 1000);
  const info = RARITY_INFO[res.rarity];
  const m = modal(`<div class="reveal"><div class="flip glow-${res.rarity}">
      <div class="face back" style="--pc:${color}"><div style="width:90px;height:90px;color:#fff">${ICONS.ball}</div></div>
      <div class="face front">${playerCard(res)}</div>
    </div></div>
    <div style="text-align:center;margin-top:14px">
      <div style="font-size:13px;font-weight:900;letter-spacing:2px;text-transform:uppercase;color:${info.color}">${info.label} !</div>
      <div style="font-size:22px;font-weight:900;margin-top:4px">${esc(res.name)}</div>
      <div class="muted" style="font-weight:800;font-size:13px">${POSITION_LABEL[res.pos]} · plafond ${info.cap}</div>
    </div>
    <div class="row" style="margin-top:18px"><button class="btn grow" data-close>Continuer</button><button class="btn primary grow" data-see>Voir la fiche</button></div>`,
  { center: true, onClose });
  m.el.querySelector('[data-see]')!.addEventListener('click', () => { m.close(); onSee(); });
}

function fmtTime(ms: number): string {
  const t = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return h > 0 ? `${h} h ${String(m).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}

registerScreen('recruit', (ctx) => {
  clearInterval(timer);
  ensureMarket();
  const s = getState();
  const stage = currentStageIndex();
  const rating = teamRating();

  const marketHtml = () => {
    const left = MARKET_REFRESH_MS - (Date.now() - s.market.refreshedAt);
    return `
    <div class="card row" style="gap:12px;margin-bottom:12px;padding:12px 14px">
      <div class="grow"><b>Nouveaux joueurs dans</b><div class="muted" style="font-size:12px;font-weight:800" data-timer>${fmtTime(left)}</div></div>
      <button class="btn sm ${s.coins >= marketRefreshCost() ? 'cyan' : 'disabled'}" data-refresh>${ICONS.swap} ${coinTag(marketRefreshCost(), true)}</button>
    </div>
    ${s.market.players.length === 0 ? '<div class="empty">Tout le marché a été acheté. Reviens plus tard ou actualise.</div>' : ''}
    ${s.market.players.map((p) => {
      const price = marketPrice(p);
      const ovr = playerOverall(p);
      return `<div class="card row" style="gap:12px;margin-bottom:10px;padding:10px">
        <div style="width:118px;flex:none">${playerCard(p)}</div>
        <div class="grow">
          <div style="font-size:16px;font-weight:900">${esc(p.name)}</div>
          <div class="muted" style="font-size:12px;font-weight:800;margin:2px 0 8px">${POSITION_LABEL[p.pos]} · plafond ${RARITY_INFO[p.rarity].cap}</div>
          <div style="font-size:12px;font-weight:800;margin-bottom:10px;color:${ovr > rating ? '#c6ff3d' : '#9aa6d1'}">${ovr > rating ? `+${ovr - rating} au-dessus de ton équipe` : 'Remplaçant / à faire progresser'}</div>
          <button class="btn sm block ${s.coins >= price ? 'gold' : 'disabled'}" data-buy="${p.id}">Acheter · ${coinTag(price, true)}</button>
        </div>
      </div>`;
    }).join('')}
    <p class="muted" style="font-size:12px;font-weight:700;text-align:center">Le marché se renouvelle gratuitement toutes les 2 heures. Les joueurs proposés progressent avec ta compétition actuelle.</p>`;
  };

  const packsHtml = () => `
    ${PACKS.map((p) => {
      const locked = stage < p.stageReq;
      const afford = s.coins >= p.cost;
      return `<div class="pack ${locked ? 'locked' : ''}" style="--pc:${p.color};--pca:${p.color}73;--pcb:${p.color}99">
        <div class="art" style="color:${p.color}">${ICONS.recruit}</div>
        <h3>${p.name}</h3>
        <div class="muted" style="font-weight:700;font-size:13px;margin-top:4px;max-width:78%">${p.desc}</div>
        <div class="odds">${RARITY_ORDER.filter((r) => p.odds[r] > 0).map((r) => `<span style="color:${RARITY_INFO[r].color}">${RARITY_INFO[r].label} ${p.odds[r]}%</span>`).join('')}</div>
        ${locked
          ? `<button class="btn block disabled">${ICONS.lock} Débloqué en ${STAGES[p.stageReq].name}</button>`
          : `<button class="btn block ${afford ? 'gold' : 'disabled'}" data-pack="${p.id}">Recruter · ${coinTag(p.cost, true)}</button>`}
      </div>`;
    }).join('')}
    <div class="card" style="margin-top:4px">
      <b>Plafonds par rareté</b>
      <div class="row" style="margin-top:10px;justify-content:space-between">
        ${RARITY_ORDER.map((r) => `<div style="text-align:center"><div style="font-size:20px;font-weight:900;color:${RARITY_INFO[r].color}">${RARITY_INFO[r].cap}</div><div class="muted" style="font-size:10px;font-weight:900;text-transform:uppercase">${RARITY_INFO[r].label}</div></div>`).join('')}
      </div>
    </div>`;

  ctx.root.innerHTML = `
    <div class="row" style="justify-content:space-between"><h1 class="h-title">Recrutement</h1><span class="chip" style="font-size:12px;padding:6px 10px">Effectif ${s.squad.length}/${MAX_SQUAD}</span></div>
    <div class="seg"><button class="${tab === 'market' ? 'on' : ''}" data-t="market">Mercato</button><button class="${tab === 'packs' ? 'on' : ''}" data-t="packs">Recruteurs</button></div>
    ${tab === 'market' ? marketHtml() : packsHtml()}
  `;

  ctx.root.querySelectorAll<HTMLElement>('[data-t]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.t as typeof tab; sfx.click(); ctx.refresh(); }));

  const timerEl = ctx.root.querySelector('[data-timer]');
  if (timerEl) {
    timer = window.setInterval(() => {
      if (!document.body.contains(timerEl)) { clearInterval(timer); return; }
      const left = MARKET_REFRESH_MS - (Date.now() - getState().market.refreshedAt);
      if (left <= 0) { clearInterval(timer); ctx.refresh(); return; }
      timerEl.textContent = fmtTime(left);
    }, 1000);
  }

  ctx.root.querySelector('[data-refresh]')?.addEventListener('click', () => {
    const err = refreshMarketPaid();
    if (err) { sfx.error(); toast(err, 'bad'); return; }
    sfx.coin();
    toast('Nouveaux joueurs sur le marché !', 'good');
    ctx.refresh();
  });

  ctx.root.querySelectorAll<HTMLElement>('[data-buy]').forEach((b) => b.addEventListener('click', () => {
    const res = buyFromMarket(b.dataset.buy!);
    if (typeof res === 'string') { sfx.error(); toast(res, 'bad'); return; }
    sfx.upgrade();
    toast(`${esc(res.name)} rejoint ton club !`, 'good');
    ctx.refresh();
  }));

  ctx.root.querySelectorAll<HTMLElement>('[data-pack]').forEach((b) => b.addEventListener('click', () => {
    const res = recruit(b.dataset.pack!);
    if (typeof res === 'string') { sfx.error(); toast(res, 'bad'); return; }
    const pack = PACKS.find((p) => p.id === b.dataset.pack)!;
    sfx.click();
    revealModal(res, pack.color, () => ctx.refresh(), () => ctx.go({ name: 'player', id: res.id }));
  }));
});
