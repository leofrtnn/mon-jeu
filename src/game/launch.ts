import Phaser from 'phaser';
import { GAME_H, GAME_W } from './layout';
import { MatchScene, type MatchConfig } from './MatchScene';

let game: Phaser.Game | null = null;

export function startMatch(parent: HTMLElement, cfg: MatchConfig): { pause: (v: boolean) => void; destroy: () => void } {
  stopMatch();
  game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: GAME_W,
    height: GAME_H,
    backgroundColor: '#0b1026',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 4 },
    render: { antialias: true, powerPreference: 'high-performance' },
    fps: { target: 60 },
    banner: false,
    scene: [],
  });
  game.scene.add('match', MatchScene, true, cfg);
  (window as unknown as { __stlGame?: Phaser.Game }).__stlGame = game;
  const scene = () => game?.scene.getScene('match') as MatchScene | undefined;
  return {
    pause: (v) => scene()?.setPaused(v),
    destroy: stopMatch,
  };
}

export function stopMatch(): void {
  if (game) {
    game.destroy(true);
    game = null;
  }
}
