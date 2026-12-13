import { registerScreen } from '../app';
import { ICONS, avatar, esc, listPlayer, modal, playerCard, toast, STAT_COLORS, coinTag, confirmDialog } from '../components';
import { getState, findPlayer } from '../../core/state';
import { autoLineup, releasePlayer, sellValue, setLineupSlot, teamRating, MAX_SQUAD } from '../../core/progression';
import { LINEUP_SLOTS } from '../../data/world';
import { POSITION_LABEL, RARITY_INFO, STAT_LABEL, playerOverall, xpForLevel, MAX_LEVEL } from '../../data/players';
import { STAT_KEYS } from '../../core/types';
import { sfx } from '../../game/sound';

const SLOT_POS: [number, number][] = [
  [50, 86], [27, 64], [73, 64], [50, 41], [50, 17],
];

registerScreen('team', (ctx) => {
  const s = getState();
  const bench = s.squad.filter((p) => !s.lineup.includes(p.id));
  ctx.root.innerHTML = `
    <div class="row" style="justify-content:space-between">
      <h1 class="h-title">Mon équipe</h1>
      <span class="chip" style="font-size:13px;padding:6px 12px">Note <b style="color:#c6ff3d;margin-left:4px">${teamRating()}</b></span>
    </div>
    <div class="mini-pitch"><div class="half"></div>
      ${s.lineup.map((id, i) => {
        const p = findPlayer(id)!;
        const [x, y] = SLOT_POS[i];
        const off = p.pos !== LINEUP_SLOTS[i];
        return `<button class="slot" style="left:${x}%;top:${y}%" data-slot="${i}">
          <div class="avatar">${avatar(p)}</div><span class="sovr">${playerOverall(p)}</span>
          <div class="sname">${esc(p.name.split(' ')[0])}</div>
          <div class="spos" ${off ? 'style="color:#ffd23d"' : ''}>${LINEUP_SLOTS[i]}${off ? ' ⚠' : ''}</div>
        </button>`;
      }).join('')}
    </div>
    <div class="row" style="margin-top:12px">
      <button class="btn grow" data-auto>${ICONS.swap} Onze auto</button>
      <button class="btn cyan grow" data-train>${ICONS.train} Entraîner</button>
    </div>
    <p class="muted" style="font-size:12px;font-weight:700;margin:10px 2px 0">Touchez un titulaire pour le remplacer. ⚠ = joueur hors de son poste naturel (il joue quand même avec ses statistiques).</p>

    <div class="section-title">Effectif <span>${s.squad.length}/${MAX_SQUAD}</span></div>
    <div class="grid3">
      ${s.squad.map((p) => `<button data-p="${p.id}" style="position:relative">${playerCard(p, { showTp: true })}${s.lineup.includes(p.id) ? '<span class="chip" style="position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);background:#c6ff3d;color:#0b1026;font-size:9px">Titulaire</span>' : ''}</button>`).join('')}
    </div>
    ${bench.length === 0 ? `<div class="card" style="margin-top:14px;text-align:center"><b>Aucun remplaçant</b><p class="muted" style="font-size:13px;font-weight:700;margin:6px 0 12px">Recrute de nouveaux talents pour renforcer ton équipe.</p><button class="btn primary sm" data-recruit>Recruter</button></div>` : ''}
  `;
  ctx.root.querySelectorAll<HTMLElement>('[data-p]').forEach((b) => b.addEventListener('click', () => { sfx.click(); ctx.go({ name: 'player', id: b.dataset.p! }); }));
  ctx.root.querySelectorAll<HTMLElement>('[data-slot]').forEach((b) => b.addEventListener('click', () => { sfx.click(); chooseForSlot(Number(b.dataset.slot), ctx.refresh); }));
  ctx.root.querySelector('[data-auto]')!.addEventListener('click', () => { autoLineup(); sfx.upgrade(); toast('Meilleur onze aligné', 'good'); ctx.refresh(); });
  ctx.root.querySelector('[data-train]')!.addEventListener('click', () => ctx.go({ name: 'training' }));
  ctx.root.querySelector('[data-recruit]')?.addEventListener('click', () => ctx.go({ name: 'recruit' }));
});

export function chooseForSlot(slot: number, done: () => void): void {
  const s = getState();
  const currentId = s.lineup[slot];
  const want = LINEUP_SLOTS[slot];
  const options = [...s.squad].filter((p) => p.id !== currentId)
    .sort((a, b) => (b.pos === want ? 1 : 0) - (a.pos === want ? 1 : 0) || playerOverall(b) - playerOverall(a));
  const cur = findPlayer(currentId)!;
  const m = modal(`<h2>Poste : ${POSITION_LABEL[want]}</h2>
    <div class="muted" style="font-size:12px;font-weight:800;margin-bottom:8px">ACTUEL</div>
    ${listPlayer(cur, '', 'disabled')}
    <div class="muted" style="font-size:12px;font-weight:800;margin:12px 0 8px">REMPLACER PAR</div>
    ${options.map((p) => listPlayer(p, s.lineup.includes(p.id) ? '<span class="chip">Échange</span>' : p.pos === want ? '<span class="chip" style="color:#c6ff3d">Poste idéal</span>' : '', `data-pick="${p.id}"`)).join('') || '<div class="empty">Aucun autre joueur. Recrute !</div>'}
    <button class="btn block" data-close style="margin-top:8px">Fermer</button>`);
  m.el.querySelectorAll<HTMLElement>('[data-pick]').forEach((b) => b.addEventListener('click', () => {
    setLineupSlot(slot, b.dataset.pick!);
    sfx.click();
    m.close();
    done();
  }));
}

registerScreen('player', (ctx, route) => {
  if (route.name !== 'player') return;
  const p = findPlayer(route.id);
  if (!p) { ctx.back(); return; }
  const s = getState();
  const info = RARITY_INFO[p.rarity];
  const slot = s.lineup.indexOf(p.id);
  const need = xpForLevel(p.level);
  ctx.root.innerHTML = `
    <div class="row" style="margin:4px 0 12px"><button class="icon-btn" data-back>${ICONS.back}</button><h1 class="h-title" style="margin:0">Fiche joueur</h1></div>
    <div class="card" style="display:flex;gap:16px;align-items:center;background:linear-gradient(140deg, ${info.color}59, rgba(20,26,64,0)), #141a40">
      <div class="avatar" style="width:110px;height:110px;flex:none">${avatar(p)}</div>
      <div class="grow">
        <div style="font-size:12px;font-weight:900;color:${info.color};letter-spacing:1px;text-transform:uppercase">${info.label}</div>
        <div style="font-size:22px;font-weight:900;line-height:1.1;margin:2px 0 6px">${esc(p.name)}</div>
        <div class="row" style="gap:6px;flex-wrap:wrap"><span class="chip">${POSITION_LABEL[p.pos]}</span><span class="chip">N° ${p.number}</span>${slot >= 0 ? `<span class="chip" style="background:#c6ff3d;color:#0b1026">Titulaire</span>` : ''}</div>
      </div>
      <div style="text-align:center"><div style="font-size:44px;font-weight:900;font-style:italic;line-height:1">${playerOverall(p)}</div><div class="muted" style="font-size:10px;font-weight:900">GÉNÉRAL</div></div>
    </div>

    <div class="card" style="margin-top:12px">
      <div class="row" style="justify-content:space-between;margin-bottom:8px"><b>Niveau ${p.level}${p.level >= MAX_LEVEL ? ' (max)' : ''}</b><span class="muted" style="font-size:12px;font-weight:800">${p.level >= MAX_LEVEL ? '—' : `${p.xp}/${need} XP`}</span></div>
      <div class="bar" style="height:9px"><i style="width:${p.level >= MAX_LEVEL ? 100 : (p.xp / need) * 100}%"></i></div>
      <div class="row" style="margin-top:12px;justify-content:space-around;text-align:center">
        <div><b style="font-size:20px">${p.matches}</b><div class="muted" style="font-size:10px;font-weight:900">MATCHS</div></div>
        <div><b style="font-size:20px">${p.goals}</b><div class="muted" style="font-size:10px;font-weight:900">BUTS</div></div>
        <div><b style="font-size:20px;color:#c6ff3d">${p.trainPoints}</b><div class="muted" style="font-size:10px;font-weight:900">PTS D'ENTR.</div></div>
        <div><b style="font-size:20px">${info.cap}</b><div class="muted" style="font-size:10px;font-weight:900">PLAFOND</div></div>
      </div>
    </div>

    <div class="section-title">Statistiques</div>
    <div class="card">
      ${STAT_KEYS.map((k) => `<div class="stat"><div class="stat-head"><span>${STAT_LABEL[k]}</span><span><b>${p.stats[k]}</b><small>/ ${info.cap}</small></span></div>
        <div class="sbar"><i style="width:${p.stats[k]}%;background:${STAT_COLORS[k]}"></i><em style="left:${info.cap}%"></em></div></div>`).join('')}
    </div>

    <div class="spacer"></div>
    <button class="btn primary big block" data-upgrade>${ICONS.bolt} Améliorer</button>
    <div class="row" style="margin-top:10px">
      <button class="btn grow" data-lineup>${slot >= 0 ? 'Changer de poste' : 'Faire titulaire'}</button>
      <button class="btn grow ${slot >= 0 ? 'disabled' : ''}" data-release style="color:#ff3d7f">Libérer (${coinTag(sellValue(p), true)})</button>
    </div>
  `;
  ctx.root.querySelector('[data-back]')!.addEventListener('click', () => ctx.back());
  ctx.root.querySelector('[data-upgrade]')!.addEventListener('click', () => ctx.go({ name: 'training', id: p.id }));
  ctx.root.querySelector('[data-lineup]')!.addEventListener('click', () => {
    const m = modal(`<h2>Choisir un poste</h2>${LINEUP_SLOTS.map((pos, i) => {
      const occ = findPlayer(getState().lineup[i])!;
      return `<button class="list-player" data-s="${i}"><div class="lp-ovr" style="font-size:14px">${pos}</div><div class="grow"><div class="lp-name">${POSITION_LABEL[pos]}</div><div class="lp-sub">Actuel : ${esc(occ.name)} (${playerOverall(occ)})</div></div>${pos === p.pos ? '<span class="chip" style="color:#c6ff3d">Idéal</span>' : ''}</button>`;
    }).join('')}<button class="btn block" data-close>Annuler</button>`);
    m.el.querySelectorAll<HTMLElement>('[data-s]').forEach((b) => b.addEventListener('click', () => {
      setLineupSlot(Number(b.dataset.s), p.id);
      m.close();
      toast(`${esc(p.name)} est titulaire`, 'good');
      ctx.refresh();
    }));
  });
  ctx.root.querySelector('[data-release]')!.addEventListener('click', async () => {
    const ok = await confirmDialog('Libérer ce joueur ?', `${esc(p.name)} quittera le club. Tu récupères ${sellValue(p)} pièces.`, 'Libérer');
    if (!ok) return;
    const err = releasePlayer(p.id);
    if (err) { toast(err, 'bad'); return; }
    sfx.coin();
    toast(`${esc(p.name)} a quitté le club`, '');
    ctx.back();
  });
});
