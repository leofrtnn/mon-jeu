import Phaser from 'phaser';
import type { Player, StageDef } from '../core/types';
import { BALL_R, BOX_D, BOX_W, CONTROLS_TOP, GAME_W, GOAL_W, PITCH, PLAYER_R } from './layout';
import { drawPitch } from './pitch';
import { sfx } from './sound';

// ------------------------------------------------------------------
// Types
// ------------------------------------------------------------------
export interface TeamConfig {
  name: string;
  short: string;
  color: number;
  color2: number;
  players: Player[]; // 5 players: GK, DEF, DEF, MID, ATT
}

export interface MatchConfig {
  home: TeamConfig;
  away: TeamConfig;
  pitch: StageDef['pitch'];
  duration: number;
  stageIndex: number;
  vibration: boolean;
  onEnd: (r: { goalsFor: number; goalsAgainst: number; scorers: string[] }) => void;
  onPause: () => void;
}

type Team = 0 | 1;

const SKINS = [0xf6d2b5, 0xe8b48f, 0xc98e64, 0xa56b43, 0x7a4a2a, 0x553220];
const HAIRS = [0x1a1a1a, 0x4a2c17, 0x8a5a2b, 0xe2c26b, 0xb33a1f];

/** Formation home spots: x fraction, u = progress from own goal (0) to opponent goal (1). */
const HOME: [number, number][] = [
  [0.5, 0.02],
  [0.28, 0.2],
  [0.72, 0.2],
  [0.5, 0.42],
  [0.5, 0.64],
];

const clamp = Phaser.Math.Clamp;
const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);

function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy || 1;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
  return dist(px, py, ax + t * dx, ay + t * dy);
}

// ------------------------------------------------------------------
// Entities
// ------------------------------------------------------------------
class Footballer {
  x = 0; y = 0; vx = 0; vy = 0;
  face = 0;
  energy = 100;
  stun = 0;
  touchCd = 0;
  tackleCd = 0;
  lunge = 0;
  lungeTried = false;
  thinkT = Math.random() * 0.3;
  holdT = 0;
  runPhase = 0;
  dribbleSide = Math.random() < 0.5 ? -1 : 1;
  targetX = 0; targetY = 0;
  container!: Phaser.GameObjects.Container;
  label!: Phaser.GameObjects.Text;
  feet: Phaser.GameObjects.Arc[] = [];

  constructor(public team: Team, public slot: number, public p: Player) {}

  get isGK(): boolean { return this.slot === 0; }
  get s() { return this.p.stats; }
  get maxSpeed(): number {
    return (125 + this.s.speed * 2.0) * (0.72 + 0.28 * (this.energy / 100));
  }
}

interface Ball {
  x: number; y: number; vx: number; vy: number;
  owner: Footballer | null;
  lastTouch: Footballer | null;
  isShot: boolean;
  shotPower: number;
  passTarget: Footballer | null;
  rolled: Set<Footballer>;
  spin: number;
}

// ------------------------------------------------------------------
// Scene
// ------------------------------------------------------------------
export class MatchScene extends Phaser.Scene {
  private cfg!: MatchConfig;
  private players: Footballer[] = [];
  private ball!: Ball;
  private ballSprite!: Phaser.GameObjects.Image;
  private ballShadow!: Phaser.GameObjects.Ellipse;
  private controlled!: Footballer;
  private ring!: Phaser.GameObjects.Image;
  private targetRing!: Phaser.GameObjects.Image;
  private score: [number, number] = [0, 0];
  private scorers: string[] = [];
  private timeLeft = 120;
  private phase: 'kickoff' | 'play' | 'goal' | 'ended' = 'kickoff';
  private phaseT = 0;
  private paused = false;
  private elapsed = 0;
  private trail!: Phaser.GameObjects.Particles.ParticleEmitter;
  private confetti!: Phaser.GameObjects.Particles.ParticleEmitter;

  // HUD
  private scoreText!: Phaser.GameObjects.Text;
  private timeText!: Phaser.GameObjects.Text;
  private bigText!: Phaser.GameObjects.Text;
  private ctrlName!: Phaser.GameObjects.Text;
  private energyBar!: Phaser.GameObjects.Rectangle;
  private btnA!: { c: Phaser.GameObjects.Arc; t: Phaser.GameObjects.Text; x: number; y: number; r: number };
  private btnB!: { c: Phaser.GameObjects.Arc; t: Phaser.GameObjects.Text; x: number; y: number; r: number };
  private pauseBtn!: { x: number; y: number; r: number };

  // Input
  private joy = { active: false, id: -1, bx: 0, by: 0, dx: 0, dy: 0 };
  private joyBase!: Phaser.GameObjects.Arc;
  private joyKnob!: Phaser.GameObjects.Arc;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private queuedA = false; // shoot / tackle
  private queuedB = false; // pass / switch

  constructor() {
    super('match');
  }

  init(cfg: MatchConfig): void {
    this.cfg = cfg;
    this.players = [];
    this.score = [0, 0];
    this.scorers = [];
    this.timeLeft = cfg.duration;
    this.phase = 'kickoff';
    this.paused = false;
    this.elapsed = 0;
  }

  // ---------------- Setup ----------------
  create(): void {
    this.makeTextures();
    drawPitch(this, this.cfg.pitch, this.cfg.home.color, this.cfg.away.color);

    this.trail = this.add.particles(0, 0, 'dot', {
      lifespan: 260, scale: { start: 0.7, end: 0 }, alpha: { start: 0.6, end: 0 }, frequency: -1, tint: 0xffffff,
    });
    this.trail.setDepth(5);

    this.ring = this.add.image(0, 0, 'ring').setTint(0xc6ff3d).setDepth(4);
    this.targetRing = this.add.image(0, 0, 'ring').setTint(0x19e3ff).setDepth(4).setScale(0.8).setAlpha(0.8);

    const teams: TeamConfig[] = [this.cfg.home, this.cfg.away];
    teams.forEach((tc, ti) => {
      tc.players.forEach((p, slot) => {
        const f = new Footballer(ti as Team, slot, p);
        this.buildSprite(f, tc);
        this.players.push(f);
      });
    });

    this.ballShadow = this.add.ellipse(0, 0, 16, 9, 0x000000, 0.35).setDepth(6);
    this.ballSprite = this.add.image(0, 0, 'ball').setDepth(7);
    this.ball = { x: PITCH.cx, y: PITCH.cy, vx: 0, vy: 0, owner: null, lastTouch: null, isShot: false, shotPower: 0, passTarget: null, rolled: new Set(), spin: 0 };

    this.confetti = this.add.particles(0, 0, 'spark', {
      lifespan: 1600, speed: { min: 200, max: 620 }, angle: { min: 0, max: 360 }, gravityY: 500,
      rotate: { min: 0, max: 360 }, scale: { start: 1.2, end: 0.6 }, frequency: -1,
      tint: [0xc6ff3d, 0x19e3ff, 0xff3d7f, 0xffd23d, 0xffffff],
    });
    this.confetti.setDepth(50);

    this.buildHud();
    this.setupInput();
    this.kickoff(Math.random() < 0.5 ? 0 : 1);
    sfx.whistle();

    this.events.on('shutdown', () => this.input.removeAllListeners());
  }

  private makeTextures(): void {
    const mk = (key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) => {
      if (this.textures.exists(key)) this.textures.remove(key);
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      draw(g);
      g.generateTexture(key, w, h);
      g.destroy();
    };
    mk('dot', 12, 12, (g) => g.fillStyle(0xffffff).fillCircle(6, 6, 6));
    mk('spark', 10, 6, (g) => g.fillStyle(0xffffff).fillRect(0, 0, 10, 6));
    mk('ring', 56, 56, (g) => { g.lineStyle(4, 0xffffff, 1).strokeCircle(28, 28, 25); });
    mk('ball', 20, 20, (g) => {
      g.fillStyle(0xffffff).fillCircle(10, 10, 9);
      g.fillStyle(0x1b1d24);
      g.fillCircle(10, 10, 3.2);
      g.fillCircle(4, 6, 2); g.fillCircle(16, 6, 2); g.fillCircle(5, 15, 2); g.fillCircle(15, 15, 2);
      g.lineStyle(1.5, 0x1b1d24, 0.9).strokeCircle(10, 10, 9);
    });
    const body = (key: string, c1: number, c2: number) => mk(key, 40, 44, (g) => {
      g.fillStyle(0x000000, 0.25).fillEllipse(20, 22, 30, 40);
      g.fillStyle(c1).fillEllipse(19, 22, 26, 38);
      g.fillStyle(c2).fillRect(15, 6, 7, 32);
      g.lineStyle(2.5, 0x0b1026, 0.85).strokeEllipse(19, 22, 26, 38);
    });
    body('body0', this.cfg.home.color, this.cfg.home.color2);
    body('body1', this.cfg.away.color, this.cfg.away.color2);
    body('gk0', 0xc6ff3d, 0x0b1026);
    body('gk1', 0xff8a1f, 0x0b1026);
  }

  private buildSprite(f: Footballer, tc: TeamConfig): void {
    const c = this.add.container(0, 0).setDepth(10);
    const shadow = this.add.ellipse(2, 4, 36, 30, 0x000000, 0.25);
    const feetL = this.add.circle(10, -7, 4.5, 0x14161e);
    const feetR = this.add.circle(10, 7, 4.5, 0x14161e);
    const body = this.add.image(-1, 0, f.isGK ? `gk${f.team}` : `body${f.team}`);
    const hair = this.add.circle(1, 0, 9, HAIRS[f.p.look.hairColor % HAIRS.length]);
    const face = this.add.circle(5, 0, 6, SKINS[f.p.look.skin % SKINS.length]);
    c.add([shadow, feetL, feetR, body, hair, face]);
    f.container = c;
    f.feet = [feetL, feetR];
    f.label = this.add.text(0, 0, String(f.p.number), {
      fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', fontSize: '14px', fontStyle: '800',
      color: f.team === 0 ? '#ffffff' : '#ffe1e1', stroke: '#0b1026', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(11);
    void tc;
  }

  private buildHud(): void {
    const font = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    const g = this.add.graphics().setDepth(40);
    g.fillStyle(0x0b1026, 0.88).fillRoundedRect(16, 16, GAME_W - 32, 112, 24);
    g.lineStyle(2, 0xffffff, 0.12).strokeRoundedRect(16, 16, GAME_W - 32, 112, 24);
    // team badges
    const badge = (x: number, tc: TeamConfig) => {
      g.fillStyle(tc.color, 1).fillCircle(x, 60, 22);
      g.fillStyle(tc.color2, 1).fillCircle(x, 60, 10);
      g.lineStyle(3, 0xffffff, 0.9).strokeCircle(x, 60, 22);
    };
    badge(70, this.cfg.home);
    badge(GAME_W - 70, this.cfg.away);
    const nameStyle = { fontFamily: font, fontSize: '17px', fontStyle: '800', color: '#ffffff' };
    this.add.text(70, 98, this.cfg.home.short, nameStyle).setOrigin(0.5).setDepth(41);
    this.add.text(GAME_W - 70, 98, this.cfg.away.short, nameStyle).setOrigin(0.5).setDepth(41);
    this.add.text(170, 60, this.trunc(this.cfg.home.name), { fontFamily: font, fontSize: '16px', fontStyle: '700', color: '#aab4d6' }).setOrigin(0.5).setDepth(41);
    this.add.text(GAME_W - 170, 60, this.trunc(this.cfg.away.name), { fontFamily: font, fontSize: '16px', fontStyle: '700', color: '#aab4d6' }).setOrigin(0.5).setDepth(41);
    this.scoreText = this.add.text(GAME_W / 2, 56, '0 - 0', { fontFamily: font, fontSize: '50px', fontStyle: '900 italic', color: '#ffffff' }).setOrigin(0.5).setDepth(41);
    this.timeText = this.add.text(GAME_W / 2, 104, '2:00', { fontFamily: font, fontSize: '20px', fontStyle: '800', color: '#c6ff3d' }).setOrigin(0.5).setDepth(41);

    this.bigText = this.add.text(GAME_W / 2, PITCH.cy, '', {
      fontFamily: font, fontSize: '110px', fontStyle: '900 italic', color: '#c6ff3d', stroke: '#0b1026', strokeThickness: 14,
    }).setOrigin(0.5).setDepth(60).setAlpha(0);

    // Controls panel
    const cg = this.add.graphics().setDepth(30);
    cg.fillStyle(0x0b1026, 0.78).fillRect(0, CONTROLS_TOP, GAME_W, 1400 - CONTROLS_TOP);
    cg.lineStyle(2, 0xffffff, 0.08).lineBetween(0, CONTROLS_TOP, GAME_W, CONTROLS_TOP);

    this.ctrlName = this.add.text(GAME_W / 2, CONTROLS_TOP + 26, '', { fontFamily: font, fontSize: '18px', fontStyle: '800', color: '#c6ff3d' }).setOrigin(0.5).setDepth(31);
    this.add.rectangle(GAME_W / 2, CONTROLS_TOP + 50, 140, 8, 0xffffff, 0.15).setDepth(31);
    this.energyBar = this.add.rectangle(GAME_W / 2 - 70, CONTROLS_TOP + 50, 140, 8, 0x19e3ff).setOrigin(0, 0.5).setDepth(32);

    this.joyBase = this.add.circle(150, 1270, 84, 0xffffff, 0.08).setStrokeStyle(3, 0xffffff, 0.25).setDepth(33);
    this.joyKnob = this.add.circle(150, 1270, 38, 0xffffff, 0.35).setDepth(34);

    const mkBtn = (x: number, y: number, r: number, color: number, label: string) => {
      const c = this.add.circle(x, y, r, color, 0.92).setStrokeStyle(4, 0xffffff, 0.7).setDepth(33);
      const t = this.add.text(x, y, label, { fontFamily: font, fontSize: r > 60 ? '24px' : '19px', fontStyle: '900', color: '#0b1026' }).setOrigin(0.5).setDepth(34);
      return { c, t, x, y, r };
    };
    this.btnA = mkBtn(608, 1262, 72, 0xc6ff3d, 'TIR');
    this.btnB = mkBtn(452, 1316, 54, 0x19e3ff, 'PASSE');
    this.pauseBtn = { x: GAME_W / 2, y: 1360, r: 26 };
    this.add.circle(this.pauseBtn.x, this.pauseBtn.y, 24, 0xffffff, 0.12).setDepth(33);
    this.add.text(this.pauseBtn.x, this.pauseBtn.y, 'II', { fontFamily: font, fontSize: '20px', fontStyle: '900', color: '#ffffff' }).setOrigin(0.5).setDepth(34);
  }

  private trunc(s: string): string {
    return s.length > 14 ? s.slice(0, 13) + '…' : s;
  }

  private setupInput(): void {
    this.input.addPointer(3);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.paused) return;
      if (dist(p.x, p.y, this.btnA.x, this.btnA.y) < this.btnA.r + 18) { this.queuedA = true; this.pressFx(this.btnA); return; }
      if (dist(p.x, p.y, this.btnB.x, this.btnB.y) < this.btnB.r + 16) { this.queuedB = true; this.pressFx(this.btnB); return; }
      if (dist(p.x, p.y, this.pauseBtn.x, this.pauseBtn.y) < this.pauseBtn.r + 12) { this.cfg.onPause(); return; }
      if (!this.joy.active && p.x < GAME_W * 0.58 && p.y > 140) {
        this.joy = { active: true, id: p.id, bx: p.x, by: p.y, dx: 0, dy: 0 };
        this.joyBase.setPosition(p.x, p.y).setAlpha(1);
        this.joyKnob.setPosition(p.x, p.y);
      }
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.joy.active || p.id !== this.joy.id) return;
      let dx = p.x - this.joy.bx, dy = p.y - this.joy.by;
      const d = Math.hypot(dx, dy);
      const max = 84;
      if (d > max) { dx = (dx / d) * max; dy = (dy / d) * max; }
      this.joy.dx = dx / max; this.joy.dy = dy / max;
      this.joyKnob.setPosition(this.joy.bx + dx, this.joy.by + dy);
    });
    const up = (p: Phaser.Input.Pointer) => {
      if (p.id !== this.joy.id) return;
      this.joy.active = false; this.joy.id = -1; this.joy.dx = 0; this.joy.dy = 0;
      this.joyBase.setPosition(150, 1270);
      this.joyKnob.setPosition(150, 1270);
    };
    this.input.on('pointerup', up);
    this.input.on('pointerupoutside', up);

    const kb = this.input.keyboard;
    if (kb) {
      this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,SPACE,E,ESC') as Record<string, Phaser.Input.Keyboard.Key>;
      kb.on('keydown-SPACE', () => { this.queuedA = true; this.pressFx(this.btnA); });
      kb.on('keydown-K', () => { this.queuedA = true; this.pressFx(this.btnA); });
      kb.on('keydown-J', () => { this.queuedB = true; this.pressFx(this.btnB); });
      kb.on('keydown-E', () => { this.queuedB = true; this.pressFx(this.btnB); });
      kb.on('keydown-ESC', () => this.cfg.onPause());
    }
  }

  private pressFx(b: { c: Phaser.GameObjects.Arc }): void {
    this.tweens.add({ targets: b.c, scale: { from: 0.86, to: 1 }, duration: 160, ease: 'Back.Out' });
  }

  setPaused(v: boolean): void {
    this.paused = v;
    if (v) this.tweens.pauseAll(); else this.tweens.resumeAll();
  }

  // ---------------- Geometry helpers ----------------
  private attackGoalY(team: Team): number { return team === 0 ? PITCH.top : PITCH.bottom; }
  private ownGoalY(team: Team): number { return team === 0 ? PITCH.bottom : PITCH.top; }
  private uToY(team: Team, u: number): number { return team === 0 ? PITCH.bottom - u * PITCH.h : PITCH.top + u * PITCH.h; }
  private yToU(team: Team, y: number): number { return team === 0 ? (PITCH.bottom - y) / PITCH.h : (y - PITCH.top) / PITCH.h; }
  private teammates(f: Footballer): Footballer[] { return this.players.filter((o) => o.team === f.team && o !== f); }
  private opponents(team: Team): Footballer[] { return this.players.filter((o) => o.team !== team); }
  private gk(team: Team): Footballer { return this.players.find((o) => o.team === team && o.isGK)!; }
  private difficulty(team: Team): { react: number; tackle: number; error: number } {
    if (team === 0) return { react: 0.28, tackle: 0.45, error: 1 };
    const s = this.cfg.stageIndex;
    return { react: Math.max(0.16, 0.5 - s * 0.06), tackle: Math.min(0.6, 0.25 + s * 0.07), error: 1.4 - s * 0.09 };
  }

  // ---------------- Kickoff / reset ----------------
  private kickoff(team: Team): void {
    for (const f of this.players) {
      const [hx, hu] = HOME[f.slot];
      const u = Math.min(hu, 0.42);
      f.x = PITCH.left + hx * PITCH.w;
      f.y = this.uToY(f.team, u * 0.95);
      f.vx = f.vy = 0;
      f.face = f.team === 0 ? -Math.PI / 2 : Math.PI / 2;
      f.stun = 0; f.touchCd = 0; f.lunge = 0; f.holdT = 0;
    }
    const kicker = this.players.find((f) => f.team === team && f.slot === 4)!;
    kicker.x = PITCH.cx; kicker.y = PITCH.cy + (team === 0 ? 22 : -22);
    Object.assign(this.ball, { x: PITCH.cx, y: PITCH.cy, vx: 0, vy: 0, owner: kicker, lastTouch: kicker, isShot: false, passTarget: null, spin: 0 });
    this.ball.rolled.clear();
    this.ballSprite.setVisible(true);
    const nearest = this.players.filter((f) => f.team === 0 && !f.isGK).sort((a, b) => dist(a.x, a.y, PITCH.cx, PITCH.cy) - dist(b.x, b.y, PITCH.cx, PITCH.cy))[0];
    this.setControlled(team === 0 ? kicker : nearest);
    this.phase = 'kickoff';
    this.phaseT = 1.0;
    this.flashText('GO !', 0x19e3ff, 0.9);
  }

  private setControlled(f: Footballer): void {
    if (f.team !== 0 || f.isGK) return;
    this.controlled = f;
    this.ctrlName?.setText(`${f.p.number} · ${f.p.name}`);
  }

  private flashText(txt: string, color: number, dur = 1.4): void {
    this.bigText.setText(txt).setColor('#' + color.toString(16).padStart(6, '0'));
    this.tweens.killTweensOf(this.bigText);
    this.bigText.setAlpha(1).setScale(0.3);
    this.tweens.add({ targets: this.bigText, scale: 1, duration: 380, ease: 'Back.Out' });
    this.tweens.add({ targets: this.bigText, alpha: 0, delay: dur * 1000, duration: 300 });
  }

  private vibrate(ms: number): void {
    if (this.cfg.vibration && navigator.vibrate) try { navigator.vibrate(ms); } catch { /* ignore */ }
  }

  // ---------------- Main loop ----------------
  update(_t: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(deltaMs / 1000, 1 / 30);
    this.elapsed += dt;

    if (this.phase === 'kickoff') {
      this.phaseT -= dt;
      if (this.phaseT <= 0) this.phase = 'play';
      this.queuedA = this.queuedB = false;
    } else if (this.phase === 'goal') {
      this.phaseT -= dt;
      this.integrateBallOnly(dt);
      if (this.phaseT <= 0) this.kickoff(this.lastConceded);
    } else if (this.phase === 'play') {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.endMatch();
      } else {
        this.step(dt);
      }
    }
    this.render(dt);
  }

  private lastConceded: Team = 0;

  private step(dt: number): void {
    this.handleUserInput(dt);
    for (const f of this.players) {
      if (f === this.controlled) continue;
      this.think(f, dt);
    }
    for (const f of this.players) this.integratePlayer(f, dt);
    this.separate();
    this.updateBall(dt);
    this.autoSwitch();
  }

  // ---------------- User ----------------
  private prevOwnerTeam: Team | null = null;

  private handleUserInput(dt: number): void {
    const f = this.controlled;
    let jx = this.joy.dx, jy = this.joy.dy;
    if (this.keys) {
      const k = this.keys;
      const kx = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
      const ky = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
      if (kx || ky) { const l = Math.hypot(kx, ky); jx = kx / l; jy = ky / l; }
    }
    const mag = Math.hypot(jx, jy);
    if (mag < 0.15) { jx = 0; jy = 0; }
    const hasBall = this.ball.owner === f;

    if (f.stun > 0) {
      f.targetX = f.x; f.targetY = f.y;
    } else if (f.lunge > 0) {
      f.targetX = f.x + Math.cos(f.face) * 200;
      f.targetY = f.y + Math.sin(f.face) * 200;
    } else {
      const sp = Math.min(1, mag);
      f.targetX = f.x + jx * 200 * (sp > 0 ? 1 : 0);
      f.targetY = f.y + jy * 200 * (sp > 0 ? 1 : 0);
      (f as Footballer & { userSpeed?: number }).userSpeed = sp;
    }

    // Context buttons
    if (this.queuedA) {
      this.queuedA = false;
      if (hasBall) this.userShoot(f, jx);
      else this.userTackle(f);
    }
    if (this.queuedB) {
      this.queuedB = false;
      if (hasBall) {
        const target = this.pickUserPassTarget(f, jx, jy);
        if (target) this.pass(f, target);
      } else {
        this.switchPlayer();
      }
    }
    void dt;
  }

  private userShoot(f: Footballer, jx: number): void {
    const gk = this.gk(1);
    let aimX: number;
    if (Math.abs(jx) > 0.2) aimX = PITCH.cx + clamp(jx, -1, 1) * GOAL_W * 0.42;
    else aimX = PITCH.cx + (gk.x < PITCH.cx ? 1 : -1) * GOAL_W * 0.32;
    this.shoot(f, aimX);
  }

  private userTackle(f: Footballer): void {
    if (f.tackleCd > 0 || f.stun > 0) return;
    // Face the ball and lunge.
    f.face = Math.atan2(this.ball.y - f.y, this.ball.x - f.x);
    f.lunge = 0.28;
    f.lungeTried = false;
    f.tackleCd = 0.7;
  }

  private switchPlayer(): void {
    const cands = this.players.filter((o) => o.team === 0 && !o.isGK && o !== this.controlled);
    cands.sort((a, b) => dist(a.x, a.y, this.ball.x, this.ball.y) - dist(b.x, b.y, this.ball.x, this.ball.y));
    if (cands[0]) this.setControlled(cands[0]);
  }

  private pickUserPassTarget(f: Footballer, jx: number, jy: number): Footballer | null {
    let dx = jx, dy = jy;
    if (Math.hypot(dx, dy) < 0.2) { dx = Math.cos(f.face); dy = Math.sin(f.face); }
    let best: Footballer | null = null, bestScore = -Infinity;
    for (const t of this.teammates(f)) {
      const vx = t.x - f.x, vy = t.y - f.y;
      const d = Math.hypot(vx, vy) || 1;
      const cos = (vx * dx + vy * dy) / d;
      let score = cos * 2 - d / 700;
      if (t.isGK) score -= 1.2;
      if (score > bestScore) { bestScore = score; best = t; }
    }
    return best;
  }

  private autoSwitch(): void {
    const owner = this.ball.owner;
    const ownerTeam = owner ? owner.team : null;
    if (owner && owner.team === 0 && !owner.isGK && owner !== this.controlled) this.setControlled(owner);
    if (ownerTeam === 1 && this.prevOwnerTeam !== 1) {
      // Lost the ball: give control to the closest defender.
      const c = this.players.filter((o) => o.team === 0 && !o.isGK)
        .sort((a, b) => dist(a.x, a.y, this.ball.x, this.ball.y) - dist(b.x, b.y, this.ball.x, this.ball.y))[0];
      if (c && dist(this.controlled.x, this.controlled.y, this.ball.x, this.ball.y) > dist(c.x, c.y, this.ball.x, this.ball.y) + 60) this.setControlled(c);
    }
    if (ownerTeam !== null) this.prevOwnerTeam = ownerTeam;
  }

  // ---------------- Actions ----------------
  private kick(f: Footballer, vx: number, vy: number, isShot: boolean, target: Footballer | null): void {
    const b = this.ball;
    b.owner = null;
    b.vx = vx; b.vy = vy;
    b.lastTouch = f;
    b.isShot = isShot;
    b.shotPower = isShot ? f.s.shot : 0;
    b.passTarget = target;
    b.rolled.clear();
    f.touchCd = 0.3;
    f.holdT = 0;
  }

  private shoot(f: Footballer, aimX: number): void {
    const goalY = this.attackGoalY(f.team);
    const d = dist(f.x, f.y, aimX, goalY);
    const err = (1 - f.s.shot / 110) * 0.2 * (f.team === 1 ? this.difficulty(1).error : 0.85) * (0.6 + d / 700);
    const ang = Math.atan2(goalY - f.y, aimX - f.x) + (Math.random() - 0.5) * 2 * err;
    const speed = 560 + f.s.shot * 5;
    this.kick(f, Math.cos(ang) * speed, Math.sin(ang) * speed, true, null);
    f.face = ang;
    sfx.kick();
    this.vibrate(25);
  }

  private pass(f: Footballer, t: Footballer): void {
    const d0 = dist(f.x, f.y, t.x, t.y);
    let speed = clamp(260 + d0 * 1.05, 320, 780) * (0.88 + f.s.pass / 500);
    const tt = d0 / speed;
    const tx = t.x + t.vx * tt * 0.8, ty = t.y + t.vy * tt * 0.8;
    const d = dist(f.x, f.y, tx, ty);
    speed = clamp(260 + d * 1.05, 320, 780) * (0.88 + f.s.pass / 500);
    const err = (1 - f.s.pass / 110) * 0.14;
    const ang = Math.atan2(ty - f.y, tx - f.x) + (Math.random() - 0.5) * 2 * err;
    this.kick(f, Math.cos(ang) * speed, Math.sin(ang) * speed, false, t);
    f.face = ang;
    if (f.team === 0 && !t.isGK) this.setControlled(t);
    sfx.pass();
  }

  private tryTackle(f: Footballer): boolean {
    const carrier = this.ball.owner;
    if (!carrier || carrier.team === f.team || f.stun > 0) return false;
    if (dist(f.x, f.y, carrier.x, carrier.y) > PLAYER_R * 2 + 14) return false;
    const atk = (carrier.s.speed + carrier.s.pass) / 2;
    const chance = clamp(0.42 + (f.s.defense - atk) / 110 + (f.team === 0 ? 0.1 : 0), 0.12, 0.9);
    sfx.tackle();
    if (Math.random() < chance) {
      this.ball.owner = f;
      this.ball.lastTouch = f;
      this.ball.isShot = false;
      this.ball.passTarget = null;
      carrier.stun = 0.55;
      carrier.touchCd = 0.6;
      f.touchCd = 0;
      this.burst(carrier.x, carrier.y, 0xffffff);
      if (f.team === 0) this.vibrate(30);
      return true;
    }
    f.stun = 0.45;
    return false;
  }

  // ---------------- AI ----------------
  private think(f: Footballer, dt: number): void {
    f.thinkT -= dt;
    const b = this.ball;
    if (f.stun > 0) { f.targetX = f.x; f.targetY = f.y; return; }

    if (f.isGK) { this.thinkGK(f, dt); return; }

    const diff = this.difficulty(f.team);
    const owner = b.owner;
    const attacking = owner ? owner.team === f.team : b.lastTouch?.team === f.team && b.passTarget !== null;

    if (owner === f) {
      if (f.thinkT <= 0) {
        f.thinkT = diff.react;
        this.carrierDecision(f);
      }
      if (this.ball.owner === f) this.dribbleTarget(f);
      return;
    }

    // Receiving a pass
    if (!owner && b.passTarget === f) {
      const t = this.interceptPoint(f);
      f.targetX = t.x; f.targetY = t.y;
      return;
    }

    // Loose ball: closest players go for it
    if (!owner) {
      const myD = dist(f.x, f.y, b.x, b.y);
      const mates = this.players.filter((o) => o.team === f.team && !o.isGK && o !== f && !(f.team === 0 && o === this.controlled));
      const closer = mates.filter((o) => dist(o.x, o.y, b.x, b.y) < myD).length;
      let go = false;
      if (f.team === 1) go = closer === 0 || (closer === 1 && myD < 220);
      else go = closer === 0 && (!this.controlled || myD < dist(this.controlled.x, this.controlled.y, b.x, b.y));
      if (go) {
        const t = this.interceptPoint(f);
        f.targetX = t.x; f.targetY = t.y;
        return;
      }
    }

    if (attacking) {
      this.supportPosition(f);
    } else {
      this.defendPosition(f, diff);
    }
  }

  private interceptPoint(f: Footballer): { x: number; y: number } {
    const b = this.ball;
    const sp = Math.hypot(b.vx, b.vy);
    if (sp < 30) return { x: b.x, y: b.y };
    // Project the ball forward by the time it takes the player to get there (rough).
    const t = clamp(dist(f.x, f.y, b.x, b.y) / (f.maxSpeed + 1), 0, 1.2);
    const decay = Math.exp(-1.1 * t);
    const travel = (1 - decay) / 1.1;
    return { x: clamp(b.x + b.vx * travel, PITCH.left, PITCH.right), y: clamp(b.y + b.vy * travel, PITCH.top, PITCH.bottom) };
  }

  private carrierDecision(f: Footballer): void {
    const goalY = this.attackGoalY(f.team);
    const dGoal = dist(f.x, f.y, PITCH.cx, goalY);
    const opps = this.opponents(f.team);
    const pressure = Math.min(...opps.map((o) => dist(o.x, o.y, f.x, f.y)));
    const shootRange = 190 + f.s.shot * 2.0;
    const gk = this.gk(f.team === 0 ? 1 : 0);

    if (dGoal < shootRange) {
      const blockers = opps.filter((o) => !o.isGK && distToSegment(o.x, o.y, f.x, f.y, PITCH.cx, goalY) < 26).length;
      const p = dGoal < 230 ? 0.85 : blockers === 0 ? 0.55 : 0.18;
      if (Math.random() < p) {
        const side = gk.x < PITCH.cx ? 1 : -1;
        const aimX = PITCH.cx + side * GOAL_W * (0.18 + Math.random() * 0.24);
        this.shoot(f, aimX);
        return;
      }
    }

    const passProb = pressure < 75 ? 0.45 + f.s.pass / 300 : 0.08;
    if (Math.random() < passProb) {
      const t = this.bestPassOption(f);
      if (t) { this.pass(f, t); return; }
    }
    // Pick a dribble side to avoid the closest defender.
    const nearest = opps.reduce((a, o) => (dist(o.x, o.y, f.x, f.y) < dist(a.x, a.y, f.x, f.y) ? o : a));
    f.dribbleSide = nearest.x > f.x ? -1 : 1;
    if (Math.abs(f.x - PITCH.cx) > PITCH.w * 0.38) f.dribbleSide = f.x > PITCH.cx ? -1 : 1;
  }

  private bestPassOption(f: Footballer): Footballer | null {
    const opps = this.opponents(f.team);
    const myU = this.yToU(f.team, f.y);
    let best: Footballer | null = null;
    let bestScore = 0.15;
    for (const t of this.teammates(f)) {
      if (t.isGK) continue;
      const d = dist(f.x, f.y, t.x, t.y);
      if (d < 70 || d > 520) continue;
      const lane = Math.min(...opps.map((o) => distToSegment(o.x, o.y, f.x, f.y, t.x, t.y)));
      const space = Math.min(...opps.map((o) => dist(o.x, o.y, t.x, t.y)));
      if (lane < 30) continue;
      const gain = this.yToU(f.team, t.y) - myU;
      const score = gain * 2.2 + Math.min(space, 140) / 140 * 0.8 + Math.min(lane, 80) / 80 * 0.4 - d / 1200;
      if (score > bestScore) { bestScore = score; best = t; }
    }
    return best;
  }

  private dribbleTarget(f: Footballer): void {
    const goalY = this.attackGoalY(f.team);
    const opps = this.opponents(f.team);
    let tx = PITCH.cx + f.dribbleSide * 60;
    let ty = goalY;
    // steer around a defender right in front
    for (const o of opps) {
      const d = dist(o.x, o.y, f.x, f.y);
      const ahead = (o.y - f.y) * (goalY - f.y) > 0;
      if (d < 110 && ahead) tx = f.x + f.dribbleSide * 160;
    }
    tx = clamp(tx, PITCH.left + 30, PITCH.right - 30);
    f.targetX = tx; f.targetY = ty;
  }

  private supportPosition(f: Footballer): void {
    const b = this.ball;
    const [hx, hu] = HOME[f.slot];
    const ballU = this.yToU(f.team, b.y);
    let u = hu + 0.2 + (ballU - 0.5) * 0.35;
    if (f.slot <= 2) u = Math.min(u, ballU - 0.05, 0.62);
    u = clamp(u, 0.08, 0.9);
    const sway = Math.sin(this.elapsed * 0.8 + f.slot * 1.7) * 50;
    let x = PITCH.left + hx * PITCH.w + sway + (b.x - PITCH.cx) * 0.2;
    if (f.slot === 3 || f.slot === 4) x += (f.slot === 3 ? -1 : 1) * 70;
    f.targetX = clamp(x, PITCH.left + 30, PITCH.right - 30);
    f.targetY = this.uToY(f.team, u);
  }

  private defendPosition(f: Footballer, diff: { react: number; tackle: number }): void {
    const b = this.ball;
    const carrier = b.owner;
    const mates = this.players.filter((o) => o.team === f.team && !o.isGK && !(f.team === 0 && o === this.controlled));
    const byDist = [...mates].sort((a, c) => dist(a.x, a.y, b.x, b.y) - dist(c.x, c.y, b.x, b.y));
    const rank = byDist.indexOf(f);
    const ownGoal = this.ownGoalY(f.team);

    // For the user team, the controlled player is the main presser: AI mates cover.
    const effRank = f.team === 0 ? rank + 1 : rank;
    const userPresses = f.team === 0;

    if (effRank === 0 || (effRank === 1 && !userPresses && f.team === 1 && dist(f.x, f.y, b.x, b.y) < 160)) {
      // Press the ball
      f.targetX = b.x + (carrier ? carrier.vx * 0.15 : 0);
      f.targetY = b.y + (carrier ? carrier.vy * 0.15 : 0);
      if (carrier && f.tackleCd <= 0 && dist(f.x, f.y, carrier.x, carrier.y) < PLAYER_R * 2 + 12 && f.thinkT <= 0) {
        f.thinkT = diff.react;
        if (Math.random() < diff.tackle) {
          f.tackleCd = 1.0;
          this.tryTackle(f);
        }
      }
      return;
    }
    if (effRank === 1) {
      // Cover: stand between ball and own goal
      f.targetX = b.x + (PITCH.cx - b.x) * 0.35;
      f.targetY = b.y + (ownGoal - b.y) * 0.4;
      if (carrier && f.tackleCd <= 0 && dist(f.x, f.y, carrier.x, carrier.y) < PLAYER_R * 2 + 10 && f.thinkT <= 0) {
        f.thinkT = diff.react;
        if (Math.random() < diff.tackle * 0.6) { f.tackleCd = 1.2; this.tryTackle(f); }
      }
      return;
    }
    const [hx, hu] = HOME[f.slot];
    const ballU = this.yToU(f.team, b.y);
    const u = clamp(hu - 0.08 + (ballU - 0.5) * 0.3, 0.08, 0.7);
    // Mark the closest attacker near the home spot.
    const homeX = PITCH.left + hx * PITCH.w + (b.x - PITCH.cx) * 0.3;
    const homeY = this.uToY(f.team, u);
    const opp = this.opponents(f.team).filter((o) => !o.isGK && o !== carrier)
      .sort((a, c) => dist(a.x, a.y, homeX, homeY) - dist(c.x, c.y, homeX, homeY))[0];
    if (opp && dist(opp.x, opp.y, homeX, homeY) < 200) {
      f.targetX = opp.x + (PITCH.cx - opp.x) * 0.15;
      f.targetY = opp.y + (ownGoal - opp.y) * 0.18;
    } else {
      f.targetX = homeX; f.targetY = homeY;
    }
  }

  private thinkGK(f: Footballer, dt: number): void {
    const b = this.ball;
    const goalY = this.ownGoalY(f.team);
    const dir = f.team === 0 ? -1 : 1; // direction toward the field from own goal
    if (b.owner === f) {
      f.holdT += dt;
      f.targetX = f.x; f.targetY = f.y;
      if (f.holdT > 0.8) {
        const t = this.bestPassOption(f) ?? this.teammates(f).filter((o) => !o.isGK).sort((a, c) => dist(a.x, a.y, f.x, f.y) - dist(c.x, c.y, f.x, f.y))[0];
        if (t) this.pass(f, t);
      }
      return;
    }
    const inBox = Math.abs(b.x - PITCH.cx) < BOX_W / 2 && Math.abs(b.y - goalY) < BOX_D;
    const speed = Math.hypot(b.vx, b.vy);
    if (!b.owner && inBox && speed < 260) {
      f.targetX = b.x; f.targetY = b.y;
      return;
    }
    if (b.owner && b.owner.team !== f.team && inBox && dist(b.x, b.y, f.x, f.y) < 90) {
      f.targetX = b.x; f.targetY = b.y; // rush out
      if (f.tackleCd <= 0 && dist(f.x, f.y, b.x, b.y) < PLAYER_R * 2 + 12) { f.tackleCd = 1; this.tryTackle(f); }
      return;
    }
    // Track ball laterally on the goal line, step out with the angle
    const tx = clamp(PITCH.cx + (b.x - PITCH.cx) * 0.4, PITCH.cx - GOAL_W / 2 + 14, PITCH.cx + GOAL_W / 2 - 14);
    const out = clamp(Math.abs(b.y - goalY) * 0.08, 18, 46);
    f.targetX = tx; f.targetY = goalY + dir * out;
  }

  // ---------------- Physics ----------------
  private integratePlayer(f: Footballer, dt: number): void {
    f.stun = Math.max(0, f.stun - dt);
    f.touchCd = Math.max(0, f.touchCd - dt);
    f.tackleCd = Math.max(0, f.tackleCd - dt);

    let max = f.maxSpeed * (this.ball.owner === f ? 0.9 : 1);
    if (f.isGK) max *= 0.95;
    if (f.lunge > 0) {
      f.lunge -= dt;
      max *= 1.75;
      if (!f.lungeTried && this.ball.owner && this.ball.owner.team !== f.team && dist(f.x, f.y, this.ball.owner.x, this.ball.owner.y) < PLAYER_R * 2 + 16) {
        f.lungeTried = true;
        this.tryTackle(f);
        f.lunge = 0;
      }
    }
    let dx = f.targetX - f.x, dy = f.targetY - f.y;
    const d = Math.hypot(dx, dy);
    let desiredSpeed = 0;
    if (f === this.controlled && f.lunge <= 0) {
      desiredSpeed = d > 1 ? max * ((f as Footballer & { userSpeed?: number }).userSpeed ?? 1) : 0;
    } else if (d > 4) {
      desiredSpeed = max * Math.min(1, d / 50);
    }
    if (f.stun > 0) desiredSpeed = 0;
    if (d > 0.001) { dx /= d; dy /= d; }
    const dvx = dx * desiredSpeed - f.vx, dvy = dy * desiredSpeed - f.vy;
    const dv = Math.hypot(dvx, dvy);
    const acc = (900 + f.s.speed * 6) * dt;
    if (dv > acc) { f.vx += (dvx / dv) * acc; f.vy += (dvy / dv) * acc; } else { f.vx += dvx; f.vy += dvy; }

    f.x += f.vx * dt; f.y += f.vy * dt;
    f.x = clamp(f.x, PITCH.left - 8, PITCH.right + 8);
    f.y = clamp(f.y, PITCH.top - 6, PITCH.bottom + 6);

    const sp = Math.hypot(f.vx, f.vy);
    if (sp > 25 && f.lunge <= 0) {
      const target = Math.atan2(f.vy, f.vx);
      f.face = Phaser.Math.Angle.RotateTo(f.face, target, 12 * dt);
    }
    // stamina
    const ratio = sp / (125 + f.s.speed * 2);
    if (ratio > 0.55) f.energy = Math.max(0, f.energy - (2.4 - f.s.stamina / 55) * dt * 1.4);
    else f.energy = Math.min(100, f.energy + 4 * dt);
    f.runPhase += sp * dt * 0.06;
  }

  private separate(): void {
    const ps = this.players;
    const min = PLAYER_R * 2 - 4;
    for (let i = 0; i < ps.length; i++) {
      for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i], b = ps[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < min) {
          const push = (min - d) / 2;
          a.x -= (dx / d) * push; a.y -= (dy / d) * push;
          b.x += (dx / d) * push; b.y += (dy / d) * push;
        }
      }
    }
  }

  private updateBall(dt: number): void {
    const b = this.ball;
    if (b.owner) {
      const o = b.owner;
      const r = PLAYER_R + BALL_R + 1;
      const tx = o.x + Math.cos(o.face) * r, ty = o.y + Math.sin(o.face) * r;
      b.x += (tx - b.x) * Math.min(1, dt * 25);
      b.y += (ty - b.y) * Math.min(1, dt * 25);
      b.vx = o.vx; b.vy = o.vy;
      b.spin += Math.hypot(o.vx, o.vy) * dt * 0.05;
      return;
    }
    this.integrateFreeBall(dt);
    if (this.phase !== 'play') return;

    // Goalkeeper saves
    const speed = Math.hypot(b.vx, b.vy);
    for (const team of [0, 1] as Team[]) {
      const gk = this.gk(team);
      if (gk.stun > 0 || b.rolled.has(gk) || !b.isShot || b.lastTouch?.team === team) continue;
      const towardGoal = (this.ownGoalY(team) - b.y) * b.vy > 0;
      const reach = PLAYER_R + 12 + gk.s.defense * 0.32;
      if (towardGoal && dist(b.x, b.y, gk.x, gk.y) < reach) {
        b.rolled.add(gk);
        const chance = clamp(0.3 + gk.s.defense / 140 - (speed - 550) / 1400 - (b.shotPower - gk.s.defense) / 180, 0.08, 0.9);
        this.diveFx(gk);
        if (Math.random() < chance) {
          sfx.save();
          if (speed > 720 && Math.random() < 0.55) {
            const dir = team === 0 ? -1 : 1;
            b.vx = (Math.random() - 0.5) * 500; b.vy = dir * Math.abs(b.vy) * 0.45;
            b.isShot = false; b.lastTouch = gk; b.rolled.clear(); b.rolled.add(gk);
            gk.touchCd = 0.4;
            this.flashSmall('PARADE !', gk.x, gk.y);
          } else {
            b.owner = gk; b.lastTouch = gk; b.isShot = false; b.passTarget = null; gk.holdT = 0;
            this.flashSmall('ARRÊT !', gk.x, gk.y);
          }
          return;
        }
      }
    }

    // Pickups / interceptions
    const order = [...this.players].sort(() => Math.random() - 0.5);
    for (const f of order) {
      if (f.touchCd > 0 || f.stun > 0) continue;
      const d = dist(f.x, f.y, b.x, b.y);
      if (d > PLAYER_R + BALL_R + 4) continue;
      const isReceiver = b.passTarget === f;
      const teammateOfKicker = b.lastTouch && b.lastTouch.team === f.team;
      if (speed < 430 || isReceiver || (f.isGK && !b.isShot)) {
        if (b.isShot && teammateOfKicker && speed > 300) continue; // don't stop own shot
        b.owner = f; b.lastTouch = f; b.isShot = false; b.passTarget = null;
        f.face = Math.atan2(b.y - f.y, b.x - f.x);
        if (f.team === 0 && !f.isGK) this.setControlled(f);
        return;
      }
      if (teammateOfKicker || b.rolled.has(f)) continue;
      b.rolled.add(f);
      if (Math.random() < f.s.defense / 240) {
        // block
        const ang = Math.atan2(b.y - f.y, b.x - f.x) + (Math.random() - 0.5);
        b.vx = Math.cos(ang) * speed * 0.35; b.vy = Math.sin(ang) * speed * 0.35;
        b.isShot = false; b.lastTouch = f; b.passTarget = null;
        sfx.tackle();
        return;
      }
    }
  }

  private integrateFreeBall(dt: number): void {
    const b = this.ball;
    const decay = Math.exp(-1.1 * dt);
    b.vx *= decay; b.vy *= decay;
    const sp = Math.hypot(b.vx, b.vy);
    if (sp < 8) { b.vx = 0; b.vy = 0; }
    if (sp > 650 && Math.random() < 0.6) this.trail.emitParticleAt(b.x, b.y);
    b.x += b.vx * dt; b.y += b.vy * dt;
    b.spin += sp * dt * 0.05;
    if (b.passTarget && sp < 120) b.passTarget = null;
    if (b.isShot && sp < 260) b.isShot = false;

    // Walls
    const L = PITCH.left - 12, R = PITCH.right + 12;
    if (b.x < L) { b.x = L; b.vx = Math.abs(b.vx) * 0.7; }
    if (b.x > R) { b.x = R; b.vx = -Math.abs(b.vx) * 0.7; }
    const inMouth = Math.abs(b.x - PITCH.cx) < GOAL_W / 2 - BALL_R / 2;
    if (this.phase === 'play' && inMouth) {
      if (b.y < PITCH.top - BALL_R) { this.goal(0); return; }
      if (b.y > PITCH.bottom + BALL_R) { this.goal(1); return; }
    }
    if (this.phase === 'goal' && inMouth) {
      // keep the ball in the net
      b.y = clamp(b.y, PITCH.top - 30, PITCH.bottom + 30);
      if (b.y <= PITCH.top - 30 || b.y >= PITCH.bottom + 30) { b.vx *= 0.3; b.vy = 0; }
      return;
    }
    const T = PITCH.top - 12, B = PITCH.bottom + 12;
    if (b.y < T) { b.y = T; b.vy = Math.abs(b.vy) * 0.7; b.isShot = false; }
    if (b.y > B) { b.y = B; b.vy = -Math.abs(b.vy) * 0.7; b.isShot = false; }
  }

  private integrateBallOnly(dt: number): void {
    if (!this.ball.owner) this.integrateFreeBall(dt);
    for (const f of this.players) {
      f.vx *= 0.9; f.vy *= 0.9;
      f.x += f.vx * dt; f.y += f.vy * dt;
    }
  }

  private goal(team: Team): void {
    this.score[team]++;
    this.lastConceded = team === 0 ? 1 : 0;
    const scorer = this.ball.lastTouch;
    if (team === 0 && scorer && scorer.team === 0) this.scorers.push(scorer.p.id);
    this.phase = 'goal';
    this.phaseT = 2.3;
    this.ball.owner = null;
    this.scoreText.setText(`${this.score[0]} - ${this.score[1]}`);
    this.tweens.add({ targets: this.scoreText, scale: { from: 1.5, to: 1 }, duration: 500, ease: 'Back.Out' });
    if (team === 0) {
      sfx.goal();
      this.flashText('BUT !', 0xc6ff3d, 1.5);
      this.confetti.explode(70, this.ball.x, this.ball.y);
      this.cameras.main.shake(350, 0.012);
      this.vibrate(120);
      if (scorer && scorer.team === 0) this.flashSmall(scorer.p.name, PITCH.cx, PITCH.cy + 90, '#ffffff', 30);
    } else {
      sfx.conceded();
      this.flashText('BUT…', 0xff3d7f, 1.3);
      this.cameras.main.shake(200, 0.006);
    }
  }

  private endMatch(): void {
    this.phase = 'ended';
    sfx.whistle(true);
    this.flashText('FIN', 0xffffff, 1.6);
    this.time.delayedCall(1700, () => {
      this.cfg.onEnd({ goalsFor: this.score[0], goalsAgainst: this.score[1], scorers: this.scorers });
    });
  }

  // ---------------- FX ----------------
  private flashSmall(txt: string, x: number, y: number, color = '#ffd23d', size = 26): void {
    const t = this.add.text(x, y - 30, txt, {
      fontFamily: 'system-ui, sans-serif', fontSize: `${size}px`, fontStyle: '900 italic', color, stroke: '#0b1026', strokeThickness: 6,
    }).setOrigin(0.5).setDepth(55);
    this.tweens.add({ targets: t, y: y - 80, alpha: 0, duration: 1100, ease: 'Cubic.Out', onComplete: () => t.destroy() });
  }

  private burst(x: number, y: number, tint: number): void {
    const e = this.add.particles(x, y, 'dot', { lifespan: 300, speed: { min: 60, max: 160 }, scale: { start: 0.6, end: 0 }, tint, emitting: false });
    e.setDepth(12);
    e.explode(10);
    this.time.delayedCall(400, () => e.destroy());
  }

  private diveFx(gk: Footballer): void {
    this.tweens.add({ targets: gk.container, scaleX: 1.25, scaleY: 0.85, yoyo: true, duration: 140 });
  }

  // ---------------- Render ----------------
  private render(dt: number): void {
    for (const f of this.players) {
      f.container.setPosition(f.x, f.y).setRotation(f.face);
      const sp = Math.hypot(f.vx, f.vy);
      const stride = sp > 20 ? Math.sin(f.runPhase) * 6 : 0;
      f.feet[0].x = 8 + stride; f.feet[1].x = 8 - stride;
      f.container.setAlpha(f.stun > 0 ? 0.6 : 1);
      f.label.setPosition(f.x, f.y + 28);
    }
    const c = this.controlled;
    if (c) {
      this.ring.setPosition(c.x, c.y).setScale(1 + Math.sin(this.elapsed * 8) * 0.06).setVisible(this.phase !== 'ended');
      this.energyBar.width = 140 * (c.energy / 100);
      this.energyBar.fillColor = c.energy > 50 ? 0x19e3ff : c.energy > 25 ? 0xffd23d : 0xff3d7f;
    }
    // pass target preview
    if (c && this.ball.owner === c) {
      const t = this.pickUserPassTarget(c, this.joy.dx, this.joy.dy);
      if (t) this.targetRing.setVisible(true).setPosition(t.x, t.y);
      else this.targetRing.setVisible(false);
      this.btnA.t.setText('TIR'); this.btnB.t.setText('PASSE');
    } else {
      this.targetRing.setVisible(false);
      this.btnA.t.setText('TACLE'); this.btnB.t.setText('CHANGER');
    }
    this.btnA.c.setAlpha(c && this.ball.owner !== c && c.tackleCd > 0 ? 0.5 : 0.92);

    const b = this.ball;
    this.ballSprite.setPosition(b.x, b.y).setRotation(b.spin);
    this.ballShadow.setPosition(b.x + 3, b.y + 5);
    const tl = Math.ceil(this.timeLeft);
    this.timeText.setText(`${Math.floor(tl / 60)}:${String(tl % 60).padStart(2, '0')}`);
    void dt;
  }
}
