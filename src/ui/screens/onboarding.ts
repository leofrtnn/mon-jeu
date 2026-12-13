import { registerScreen } from '../app';
import { ICONS, hex, toast } from '../components';
import { newGame } from '../../core/state';
import { sfx } from '../../game/sound';

const COLORS: [number, number][] = [
  [0x19e3ff, 0x0b1026], [0xc6ff3d, 0x0b1026], [0xff3d7f, 0xffffff], [0xff7a3d, 0x0b1026], [0x8f7bff, 0xffffff], [0xffd23d, 0x0b1026],
  [0xffffff, 0xe63946], [0x0b1026, 0x19e3ff], [0xe63946, 0xffffff], [0x2a9d8f, 0xffd23d], [0x1d3557, 0xffffff], [0x111111, 0xc6ff3d],
];

registerScreen('onboarding', (ctx) => {
  let sel = 0;
  const draw = () => {
    ctx.root.innerHTML = `<div class="onboard">
      <div class="logo">
        <div class="ball-ico" style="color:#c6ff3d">${ICONS.ball}</div>
        <div class="l1">STREET TO</div>
        <div class="l2">LEGEND</div>
        <p class="muted" style="font-weight:700;margin-top:12px">Du city stade à la Coupe du Monde.<br>Crée ton club et deviens une légende.</p>
      </div>
      <div class="card">
        <div class="field"><label>Nom du club</label><input maxlength="22" placeholder="FC Bitume" data-name value="${(ctx.root.querySelector('[data-name]') as HTMLInputElement | null)?.value ?? ''}"></div>
        <div class="field"><label>Couleurs</label><div class="colors">
          ${COLORS.map(([a, b], i) => `<button data-c="${i}" class="${i === sel ? 'on' : ''}" style="background:${hex(a)};--c2:${hex(b)}" aria-label="couleur ${i + 1}"></button>`).join('')}
        </div></div>
        <button class="btn primary big block" data-start>Créer mon club</button>
      </div>
    </div>`;
    ctx.root.querySelectorAll<HTMLElement>('[data-c]').forEach((b) => b.addEventListener('click', () => {
      sel = Number(b.dataset.c);
      ctx.root.querySelectorAll('[data-c]').forEach((x) => x.classList.toggle('on', x === b));
      sfx.click();
    }));
    ctx.root.querySelector('[data-start]')!.addEventListener('click', () => {
      const name = (ctx.root.querySelector('[data-name]') as HTMLInputElement).value.trim() || 'FC Bitume';
      const [c1, c2] = COLORS[sel];
      newGame(name, c1, c2);
      sfx.upgrade();
      toast('Bienvenue au quartier ! Ton équipe t\'attend.', 'good');
      ctx.go({ name: 'home' });
    });
  };
  draw();
});
