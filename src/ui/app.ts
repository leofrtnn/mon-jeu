import { getState, subscribe } from '../core/state';
import { claimableCount, clubLevelInfo } from '../core/progression';
import { ICONS, crest, esc, fmt, modal, toast, confirmDialog } from './components';
import { sfx, setSoundEnabled } from '../game/sound';
import { update, resetSave } from '../core/state';

export type Route =
  | { name: 'home' }
  | { name: 'team' }
  | { name: 'player'; id: string }
  | { name: 'training'; id?: string }
  | { name: 'recruit' }
  | { name: 'matches'; focus?: string }
  | { name: 'ranking'; tab?: 'rank' | 'progress' }
  | { name: 'onboarding' };

export interface ScreenCtx {
  root: HTMLElement; // the scrollable screen element
  go: (r: Route) => void;
  back: () => void;
  refresh: () => void;
}

type ScreenFn = (ctx: ScreenCtx, route: Route) => void;
const screens: Record<string, ScreenFn> = {};
export function registerScreen(name: Route['name'], fn: ScreenFn): void {
  screens[name] = fn;
}

const TAB_FOR: Record<Route['name'], string> = {
  home: 'home', team: 'team', player: 'team', training: 'team', recruit: 'recruit', matches: 'matches', ranking: 'ranking', onboarding: '',
};

let current: Route = { name: 'home' };
const history: Route[] = [];
let appEl: HTMLElement;
let scrollMemo: Record<string, number> = {};

export function initApp(el: HTMLElement): void {
  appEl = el;
  subscribe(() => {
    // Live-update header values without re-rendering the whole screen.
    updateHeader();
  });
}

export function go(r: Route, push = true): void {
  if (push && current.name !== 'onboarding') history.push(current);
  if (history.length > 30) history.shift();
  const prevScreen = appEl.querySelector('.screen') as HTMLElement | null;
  if (prevScreen) scrollMemo[current.name] = prevScreen.scrollTop;
  current = r;
  render(false);
}

export function back(): void {
  const r = history.pop() ?? { name: 'home' as const };
  current = r;
  render(true);
}

export function currentRoute(): Route {
  return current;
}

/** Re-renders the current screen (keeps scroll). */
export function refresh(): void {
  const prevScreen = appEl.querySelector('.screen') as HTMLElement | null;
  const top = prevScreen?.scrollTop ?? 0;
  render(false, top);
}

function render(restoreScroll: boolean, keepTop?: number): void {
  const r = current;
  const showChrome = r.name !== 'onboarding';
  appEl.innerHTML = `<div class="shell">
    ${showChrome ? header() : ''}
    <div class="screen fade-in ${showChrome ? '' : 'no-tab'}"></div>
    ${showChrome ? tabbar(TAB_FOR[r.name]) : ''}
  </div>`;
  const screenEl = appEl.querySelector('.screen') as HTMLElement;
  const ctx: ScreenCtx = { root: screenEl, go, back, refresh };
  screens[r.name]?.(ctx, r);
  if (keepTop !== undefined) screenEl.scrollTop = keepTop;
  else if (restoreScroll) screenEl.scrollTop = scrollMemo[r.name] ?? 0;
  if (showChrome) bindChrome();
}

function header(): string {
  const s = getState();
  const lvl = clubLevelInfo();
  return `<div class="topbar">
    ${crest(s.club.name, s.club.color, s.club.color2, 'club-badge')}
    <div class="club-meta">
      <div class="club-name">${esc(s.club.name)}</div>
      <div class="club-lvl"><span data-h="lvl">NIV ${lvl.level}</span><div class="bar"><i data-h="lvlbar" style="width:${(lvl.cur / lvl.need) * 100}%"></i></div></div>
    </div>
    <div class="pill" data-h="coins"><i class="coin"></i><span>${fmt(s.coins)}</span></div>
    <button class="icon-btn" data-nav="settings" aria-label="Réglages">${ICONS.gear}</button>
  </div>`;
}

let lastCoins = -1;
function updateHeader(): void {
  if (!appEl) return;
  const s = getState();
  const coinsEl = appEl.querySelector('[data-h="coins"]');
  if (coinsEl) {
    coinsEl.querySelector('span')!.textContent = fmt(s.coins);
    if (lastCoins !== -1 && s.coins !== lastCoins) {
      coinsEl.classList.remove('bump');
      void (coinsEl as HTMLElement).offsetWidth;
      coinsEl.classList.add('bump');
    }
  }
  lastCoins = s.coins;
  const lvl = clubLevelInfo();
  const l = appEl.querySelector('[data-h="lvl"]');
  if (l) l.textContent = `NIV ${lvl.level}`;
  const lb = appEl.querySelector('[data-h="lvlbar"]') as HTMLElement | null;
  if (lb) lb.style.width = `${(lvl.cur / lvl.need) * 100}%`;
  const dot = appEl.querySelector('[data-h="dot"]') as HTMLElement | null;
  const n = claimableCount();
  if (dot) { dot.textContent = String(n); dot.style.display = n > 0 ? '' : 'none'; }
}

function tabbar(active: string): string {
  const n = claimableCount();
  const tab = (id: string, label: string, icon: string) =>
    `<button class="tab ${active === id ? 'on' : ''}" data-tab="${id}">${icon}<span>${label}</span>${id === 'home' ? `<span class="dot" data-h="dot" style="${n > 0 ? '' : 'display:none'}">${n}</span>` : ''}</button>`;
  return `<nav class="tabbar">
    ${tab('home', 'Accueil', ICONS.home)}
    ${tab('team', 'Équipe', ICONS.team)}
    <button class="tab play ${active === 'matches' ? 'on' : ''}" data-tab="matches"><div class="ball-btn">${ICONS.ball}</div><span>Jouer</span></button>
    ${tab('recruit', 'Recrues', ICONS.recruit)}
    ${tab('ranking', 'Classement', ICONS.trophy)}
  </nav>`;
}

function bindChrome(): void {
  appEl.querySelectorAll<HTMLElement>('[data-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      sfx.click();
      const t = b.dataset.tab as Route['name'];
      history.length = 0;
      go({ name: t } as Route, false);
    }),
  );
  appEl.querySelector('[data-nav="settings"]')?.addEventListener('click', openSettings);
}

function openSettings(): void {
  sfx.click();
  const s = getState();
  const m = modal(`<h2>Réglages</h2>
    <div class="card" style="padding:6px 14px">
      <label class="reward-line"><span>Sons</span><input type="checkbox" data-set="sound" ${s.settings.sound ? 'checked' : ''} style="width:22px;height:22px;accent-color:#c6ff3d"></label>
      <label class="reward-line"><span>Vibrations</span><input type="checkbox" data-set="vibration" ${s.settings.vibration ? 'checked' : ''} style="width:22px;height:22px;accent-color:#c6ff3d"></label>
    </div>
    <p class="muted" style="font-size:12px;font-weight:700;margin:14px 2px">La progression est sauvegardée automatiquement sur cet appareil après chaque action.</p>
    <button class="btn block" data-reset style="color:#ff3d7f">Réinitialiser la partie</button>
    <div class="spacer"></div>
    <button class="btn block primary" data-close>Fermer</button>`);
  m.el.querySelectorAll<HTMLInputElement>('[data-set]').forEach((inp) =>
    inp.addEventListener('change', () => {
      const k = inp.dataset.set as 'sound' | 'vibration';
      update((st) => { st.settings[k] = inp.checked; });
      if (k === 'sound') setSoundEnabled(inp.checked);
    }),
  );
  m.el.querySelector('[data-reset]')!.addEventListener('click', async () => {
    m.close();
    const ok = await confirmDialog('Tout effacer ?', 'Ton club, tes joueurs et ta progression seront définitivement supprimés.', 'Effacer');
    if (ok) {
      resetSave();
      history.length = 0;
      go({ name: 'onboarding' }, false);
      toast('Nouvelle partie', '');
    }
  });
}
