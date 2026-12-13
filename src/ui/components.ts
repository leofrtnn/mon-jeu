import type { Player, StatKey } from '../core/types';
import { STAT_KEYS } from '../core/types';
import { POSITION_LABEL, RARITY_INFO, STAT_SHORT, playerOverall } from '../data/players';
import { getState } from '../core/state';

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

export const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');

export function fmt(n: number): string {
  return n >= 10000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1) + 'k' : n.toLocaleString('fr-FR');
}

export function initials(name: string): string {
  const parts = name.replace(/[^\p{L}\p{N} ]/gu, '').trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?';
}

/** Text colour readable on top of the given background colour. */
export function contrast(n: number): string {
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#0b1026' : '#ffffff';
}

// ---------------- Icons ----------------
const I = (d: string, fill = false) =>
  `<svg viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

export const ICONS = {
  home: I('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>'),
  team: I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c3 0 5.5 2 5.5 5"/>'),
  ball: I('<circle cx="12" cy="12" r="9.5"/><path d="M12 7l4 3-1.5 4.6h-5L8 10z" fill="currentColor"/><path d="M12 7V2.5M16 10l4.5-1.5M14.5 14.6l2.8 4M9.5 14.6l-2.8 4M8 10L3.5 8.5"/>'),
  recruit: I('<path d="M4 7h16v13H4z"/><path d="M4 7l2-3h12l2 3"/><path d="M12 11v6M9 14h6"/>'),
  trophy: I('<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4"/><path d="M12 13v4M8 21h8M9 17h6v4H9z"/>'),
  train: I('<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>'),
  gear: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1A2 2 0 1 1 4.3 17l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1A2 2 0 1 1 7 4.3l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1A2 2 0 1 1 19.7 7l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  back: I('<path d="M15 5l-7 7 7 7"/>'),
  close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  gift: I('<path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14"/><path d="M12 7c-2-4-6-4-6-1.5S10 7 12 7zM12 7c2-4 6-4 6-1.5S14 7 12 7z"/>'),
  lock: I('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  play: I('<path d="M7 4l13 8-13 8z"/>', true),
  star: I('<path d="M12 2.8l2.8 6 6.4.6-4.8 4.3 1.4 6.4L12 16.8 6.2 20l1.4-6.3L2.8 9.4l6.4-.6z"/>', true),
  bolt: I('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', true),
  chart: I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  swap: I('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
  target: I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>'),
};

// ---------------- Avatar ----------------
const SKINS = ['#f6d2b5', '#e8b48f', '#c98e64', '#a56b43', '#7a4a2a', '#553220'];
const HAIRS = ['#1a1a1a', '#4a2c17', '#8a5a2b', '#e2c26b', '#b33a1f'];

export function avatar(p: Player, color?: number, color2?: number): string {
  const s = getState();
  const c1 = hex(color ?? s.club.color);
  const c2 = hex(color2 ?? s.club.color2);
  const skin = SKINS[p.look.skin % SKINS.length];
  const hair = HAIRS[p.look.hairColor % HAIRS.length];
  const rc = RARITY_INFO[p.rarity].color;
  const id = `g${p.id.replace(/[^a-z0-9]/gi, '')}${Math.random().toString(36).slice(2, 6)}`;
  let hairSvg = '';
  switch (p.look.hair % 6) {
    case 0: hairSvg = `<path d="M33 40c0-12 8-19 17-19s17 7 17 19c-3-6-9-9-17-9s-14 3-17 9z" fill="${hair}"/>`; break;
    case 1: hairSvg = `<path d="M34 38c1-10 8-15 16-15s15 5 16 15c-4-3-9-5-16-5s-12 2-16 5z" fill="${hair}" opacity="0.85"/>`; break;
    case 2: hairSvg = `<circle cx="50" cy="34" r="20" fill="${hair}"/>`; break;
    case 3: hairSvg = `<path d="M45 18h10l-1 18h-8z" fill="${hair}"/><path d="M35 39c1-8 6-13 15-13s14 5 15 13c-4-4-9-5-15-5s-11 1-15 5z" fill="${hair}" opacity="0.6"/>`; break;
    case 4: hairSvg = `<path d="M31 50c-2-20 7-29 19-29s21 9 19 29c-2-8-4-12-6-14-4 2-9 3-13 3s-9-1-13-3c-2 2-4 6-6 14z" fill="${hair}"/>`; break;
    default: hairSvg = '';
  }
  const behind = p.look.hair % 6 === 2 ? hairSvg : '';
  const front = p.look.hair % 6 === 2 ? '' : hairSvg;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="${id}" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="${rc}" stop-opacity="0.55"/><stop offset="1" stop-color="#0b1026" stop-opacity="0.9"/></radialGradient>
    <clipPath id="c${id}"><circle cx="50" cy="50" r="48"/></clipPath></defs>
    <circle cx="50" cy="50" r="48" fill="url(#${id})"/>
    <g clip-path="url(#c${id})">
      ${behind}
      <path d="M14 104c2-20 16-32 36-32s34 12 36 32z" fill="${c1}"/>
      <path d="M44 72h12l-2 32h-8z" fill="${c2}" opacity="0.9"/>
      <path d="M42 66h16v10c-3 3-13 3-16 0z" fill="${skin}" />
      <ellipse cx="50" cy="45" rx="16" ry="19" fill="${skin}"/>
      <circle cx="44" cy="46" r="2.1" fill="#1b1d24"/><circle cx="56" cy="46" r="2.1" fill="#1b1d24"/>
      <path d="M45 55c3 2.5 7 2.5 10 0" stroke="#1b1d24" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${front}
      <text x="50" y="95" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="15" fill="${c2}">${p.number}</text>
    </g>
    <circle cx="50" cy="50" r="47" fill="none" stroke="${rc}" stroke-width="3"/>
  </svg>`;
}

export function playerCard(p: Player, opts: { showTp?: boolean } = {}): string {
  const info = RARITY_INFO[p.rarity];
  return `<div class="pcard ${p.rarity}" style="--rc:${info.color};--rca:${info.color}66;--rcb:${info.color}b3">
    <div class="ovr"><b>${playerOverall(p)}</b><span>${p.pos}</span></div>
    <div class="lvl">NIV ${p.level}</div>
    ${opts.showTp && p.trainPoints > 0 ? `<div class="tp">${p.trainPoints}</div>` : ''}
    <div class="avatar">${avatar(p)}</div>
    <div class="pname">${esc(p.name)}</div>
    <div class="rlabel">${info.label}</div>
    <div class="mini">${STAT_KEYS.map((k) => `<div><b>${p.stats[k]}</b>${STAT_SHORT[k]}</div>`).join('')}</div>
  </div>`;
}

export function listPlayer(p: Player, right = '', attrs = ''): string {
  const info = RARITY_INFO[p.rarity];
  return `<button class="list-player" ${attrs}>
    <div class="avatar">${avatar(p)}</div>
    <div class="grow">
      <div class="lp-name">${esc(p.name)}</div>
      <div class="lp-sub"><span style="color:${info.color}">${info.label}</span> · ${POSITION_LABEL[p.pos]} · Niv ${p.level}</div>
    </div>
    ${right}
    <div class="lp-ovr">${playerOverall(p)}</div>
  </button>`;
}

export const STAT_COLORS: Record<StatKey, string> = {
  speed: 'linear-gradient(90deg,#19e3ff,#2f8bff)',
  shot: 'linear-gradient(90deg,#ff3d7f,#ff7a3d)',
  pass: 'linear-gradient(90deg,#c6ff3d,#5fe36b)',
  defense: 'linear-gradient(90deg,#8f7bff,#5d5bff)',
  stamina: 'linear-gradient(90deg,#ffd23d,#ff9e1f)',
};

export function stars(n: number, max = 3): string {
  let s = '';
  for (let i = 0; i < max; i++) s += i < n ? '★' : '<span class="off">★</span>';
  return `<span class="stars-line">${s}</span>`;
}

export function crest(name: string, color: number, color2: number, cls = 'crest'): string {
  return `<div class="${cls}" style="background:radial-gradient(circle at 30% 25%, rgba(255,255,255,0.35), transparent 55%), ${hex(color)};color:${contrast(color)};box-shadow:inset 0 0 0 4px ${hex(color2)}, 0 8px 20px rgba(0,0,0,0.35)">${esc(initials(name))}</div>`;
}

export function coinTag(n: number, sm = false): string {
  return `<span class="row" style="gap:5px;display:inline-flex"><i class="coin${sm ? ' sm' : ''}"></i><b>${fmt(n)}</b></span>`;
}

// ---------------- Toast ----------------
let toastRoot: HTMLElement | null = null;
export function toast(msg: string, kind: 'good' | 'bad' | '' = ''): void {
  if (!toastRoot) {
    toastRoot = document.createElement('div');
    toastRoot.className = 'toasts';
    document.body.appendChild(toastRoot);
  }
  const t = document.createElement('div');
  t.className = `toast ${kind}`;
  t.innerHTML = msg;
  toastRoot.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2200);
  setTimeout(() => t.remove(), 2550);
}

// ---------------- Modal ----------------
export function modal(html: string, opts: { center?: boolean; onClose?: () => void; dismissable?: boolean } = {}): { el: HTMLElement; close: () => void } {
  const wrap = document.createElement('div');
  wrap.className = `modal-wrap${opts.center ? ' center' : ''}`;
  wrap.innerHTML = `<div class="modal">${opts.center ? '' : '<div class="grab"></div>'}${html}</div>`;
  document.body.appendChild(wrap);
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    wrap.remove();
    opts.onClose?.();
  };
  if (opts.dismissable !== false) {
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  }
  wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
  return { el: wrap.querySelector('.modal') as HTMLElement, close };
}

export function confirmDialog(title: string, text: string, okLabel: string, cls = 'pink'): Promise<boolean> {
  return new Promise((resolve) => {
    let result = false;
    const m = modal(`<h2>${title}</h2><p class="muted" style="font-weight:700;margin:0 0 18px">${text}</p>
      <div class="row"><button class="btn grow" data-close>Annuler</button><button class="btn ${cls} grow" data-ok>${okLabel}</button></div>`,
    { center: true, onClose: () => resolve(result) });
    m.el.querySelector('[data-ok]')!.addEventListener('click', () => { result = true; m.close(); });
  });
}
