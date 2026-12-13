import Phaser from 'phaser';
import type { StageDef } from '../core/types';
import { BOX_D, BOX_W, GAME_H, GAME_W, GOAL_DEPTH, GOAL_W, PITCH } from './layout';

interface Theme {
  bg: number;
  surface: number;
  stripe: number;
  line: number;
  lineAlpha: number;
  crowd: boolean;
  night: boolean;
  boards: number[];
}

const THEMES: Record<StageDef['pitch'], Theme> = {
  street: { bg: 0x2a2d38, surface: 0x50545f, stripe: 0x585c68, line: 0xf5d547, lineAlpha: 0.85, crowd: false, night: false, boards: [0xff7a3d, 0x3dd6ff, 0xff3d7f] },
  local: { bg: 0x3d5a2e, surface: 0x3f9644, stripe: 0x47a24c, line: 0xffffff, lineAlpha: 0.8, crowd: false, night: false, boards: [0x6be36b, 0xffffff] },
  regional: { bg: 0x1d2b3a, surface: 0x2f9e4a, stripe: 0x37ab53, line: 0xffffff, lineAlpha: 0.9, crowd: true, night: false, boards: [0x3dd6ff, 0x0b1026, 0xffffff] },
  national: { bg: 0x161a2e, surface: 0x2aa152, stripe: 0x33b05c, line: 0xffffff, lineAlpha: 0.95, crowd: true, night: false, boards: [0xff3d7f, 0x19e3ff, 0xffd23d] },
  europe: { bg: 0x0a0f2a, surface: 0x1f8a4a, stripe: 0x269652, line: 0xe8f0ff, lineAlpha: 0.95, crowd: true, night: true, boards: [0x8f7bff, 0x19e3ff, 0x0a0f2a] },
  world: { bg: 0x120f08, surface: 0x26a254, stripe: 0x2fb05e, line: 0xffffff, lineAlpha: 1, crowd: true, night: true, boards: [0xffd23d, 0x111111, 0xffd23d] },
};

export function drawPitch(scene: Phaser.Scene, kind: StageDef['pitch'], homeColor: number, awayColor: number): void {
  const t = THEMES[kind];
  const g = scene.add.graphics();
  g.fillStyle(t.bg, 1).fillRect(0, 0, GAME_W, GAME_H);

  const rnd = new Phaser.Math.RandomDataGenerator([kind]);

  // Surroundings
  if (t.crowd) {
    const palette = [homeColor, awayColor, 0xffffff, 0x223355, 0xffd23d, 0xff3d7f];
    for (let i = 0; i < 1300; i++) {
      const side = rnd.between(0, 3);
      let x = 0, y = 0;
      if (side === 0) { x = rnd.between(0, GAME_W); y = rnd.between(120, PITCH.top - 40); }
      else if (side === 1) { x = rnd.between(0, GAME_W); y = rnd.between(PITCH.bottom + 40, GAME_H); }
      else if (side === 2) { x = rnd.between(0, PITCH.left - 22); y = rnd.between(120, GAME_H); }
      else { x = rnd.between(PITCH.right + 22, GAME_W); y = rnd.between(120, GAME_H); }
      g.fillStyle(rnd.pick(palette), t.night ? 0.45 : 0.6).fillCircle(x, y, rnd.between(2, 4));
    }
  } else if (kind === 'street') {
    // graffiti blobs on the walls
    const cols = [0xff7a3d, 0x3dd6ff, 0xff3d7f, 0xc6ff3d, 0x8f7bff];
    for (let i = 0; i < 26; i++) {
      g.fillStyle(rnd.pick(cols), 0.22);
      const x = rnd.pick([rnd.between(0, PITCH.left - 10), rnd.between(PITCH.right + 10, GAME_W)]);
      g.fillEllipse(x, rnd.between(140, GAME_H), rnd.between(30, 70), rnd.between(20, 60));
    }
  } else {
    for (let i = 0; i < 400; i++) {
      g.fillStyle(rnd.pick([0x4c7038, 0x355026, 0x5d8a43]), 0.6).fillCircle(rnd.between(0, GAME_W), rnd.between(120, GAME_H), rnd.between(2, 6));
    }
  }

  // Ad boards
  if (kind !== 'street' && kind !== 'local') {
    const n = 8;
    for (let i = 0; i < n; i++) {
      const c = t.boards[i % t.boards.length];
      g.fillStyle(c, 0.9);
      const seg = (PITCH.w + 40) / n;
      g.fillRect(PITCH.left - 20 + i * seg, PITCH.top - 34, seg - 4, 12);
      g.fillRect(PITCH.left - 20 + i * seg, PITCH.bottom + 22, seg - 4, 12);
    }
  }

  // Playing surface with stripes
  const pad = 18;
  g.fillStyle(t.surface, 1).fillRoundedRect(PITCH.left - pad, PITCH.top - pad, PITCH.w + pad * 2, PITCH.h + pad * 2, 14);
  const stripes = 12;
  const sh = PITCH.h / stripes;
  for (let i = 0; i < stripes; i += 2) {
    g.fillStyle(t.stripe, 1).fillRect(PITCH.left - pad, PITCH.top + i * sh, PITCH.w + pad * 2, sh);
  }
  if (kind === 'street') {
    for (let i = 0; i < 600; i++) {
      g.fillStyle(rnd.pick([0x3e424c, 0x666a75]), 0.5).fillRect(rnd.between(PITCH.left, PITCH.right), rnd.between(PITCH.top, PITCH.bottom), 2, 2);
    }
  }
  if (t.night) {
    // floodlight glows
    g.fillStyle(0xffffff, 0.05);
    for (const [x, y] of [[PITCH.left, PITCH.top], [PITCH.right, PITCH.top], [PITCH.left, PITCH.bottom], [PITCH.right, PITCH.bottom]]) {
      g.fillCircle(x, y, 260);
    }
  }

  // Boundary wall (arcade: ball bounces)
  g.lineStyle(6, kind === 'street' ? 0x1b1d24 : 0xffffff, kind === 'street' ? 1 : 0.25);
  g.strokeRoundedRect(PITCH.left - pad, PITCH.top - pad, PITCH.w + pad * 2, PITCH.h + pad * 2, 14);

  // Markings
  g.lineStyle(4, t.line, t.lineAlpha);
  g.strokeRect(PITCH.left, PITCH.top, PITCH.w, PITCH.h);
  g.lineBetween(PITCH.left, PITCH.cy, PITCH.right, PITCH.cy);
  g.strokeCircle(PITCH.cx, PITCH.cy, 80);
  g.fillStyle(t.line, t.lineAlpha).fillCircle(PITCH.cx, PITCH.cy, 6);
  // boxes
  g.strokeRect(PITCH.cx - BOX_W / 2, PITCH.top, BOX_W, BOX_D);
  g.strokeRect(PITCH.cx - BOX_W / 2, PITCH.bottom - BOX_D, BOX_W, BOX_D);
  g.strokeRect(PITCH.cx - GOAL_W / 2 - 20, PITCH.top, GOAL_W + 40, 50);
  g.strokeRect(PITCH.cx - GOAL_W / 2 - 20, PITCH.bottom - 50, GOAL_W + 40, 50);
  g.beginPath();
  g.arc(PITCH.cx, PITCH.top + BOX_D, 50, 0, Math.PI, false);
  g.strokePath();
  g.beginPath();
  g.arc(PITCH.cx, PITCH.bottom - BOX_D, 50, Math.PI, Math.PI * 2, false);
  g.strokePath();
  g.fillCircle(PITCH.cx, PITCH.top + 100, 5);
  g.fillCircle(PITCH.cx, PITCH.bottom - 100, 5);

  // Goals (net)
  drawGoal(g, PITCH.top, -1, awayColor);
  drawGoal(g, PITCH.bottom, 1, homeColor);
}

function drawGoal(g: Phaser.GameObjects.Graphics, lineY: number, dir: number, color: number): void {
  const x0 = PITCH.cx - GOAL_W / 2;
  const y0 = dir < 0 ? lineY - GOAL_DEPTH : lineY;
  g.fillStyle(0x000000, 0.35).fillRect(x0, y0, GOAL_W, GOAL_DEPTH);
  g.lineStyle(1, 0xffffff, 0.35);
  for (let x = x0; x <= x0 + GOAL_W; x += 12) g.lineBetween(x, y0, x, y0 + GOAL_DEPTH);
  for (let y = y0; y <= y0 + GOAL_DEPTH; y += 10) g.lineBetween(x0, y, x0 + GOAL_W, y);
  g.lineStyle(6, 0xffffff, 1);
  g.strokeRect(x0, y0, GOAL_W, GOAL_DEPTH);
  g.lineStyle(3, color, 0.9);
  g.lineBetween(x0, lineY, x0 + GOAL_W, lineY);
}
