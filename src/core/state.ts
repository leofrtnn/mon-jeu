import type { GameState, Player, Position } from './types';
import { createPlayer, mulberry32 } from '../data/players';

const SAVE_KEY = 'street-to-legend/save';
const SAVE_VERSION = 1;

type Listener = (s: GameState) => void;
const listeners = new Set<Listener>();

let state: GameState | null = null;

export function hasSave(): boolean {
  try {
    return !!localStorage.getItem(SAVE_KEY);
  } catch {
    return false;
  }
}

export function getState(): GameState {
  if (!state) throw new Error('No game loaded');
  return state;
}

export function isLoaded(): boolean {
  return state !== null;
}

export function load(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.squad)) return null;
    state = migrate(parsed);
    return state;
  } catch (e) {
    console.warn('Save corrupted, ignoring', e);
    return null;
  }
}

function migrate(s: GameState): GameState {
  // Fill in any field added after the first release.
  const fresh = blankState('Mon Club', 0x19e3ff, 0x0b1026);
  return {
    ...fresh,
    ...s,
    stats: { ...fresh.stats, ...s.stats },
    settings: { ...fresh.settings, ...s.settings },
    market: s.market && Array.isArray(s.market.players) ? s.market : fresh.market,
    version: SAVE_VERSION,
  };
}

export function save(): void {
  if (!state) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Save failed', e);
  }
}

/** Apply a mutation, persist immediately and notify the UI. */
export function update(fn: (s: GameState) => void): void {
  const s = getState();
  fn(s);
  save();
  listeners.forEach((l) => l(s));
}

export function subscribe(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function resetSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
  state = null;
}

function blankState(name: string, color: number, color2: number): GameState {
  return {
    version: SAVE_VERSION,
    created: Date.now(),
    club: { name, color, color2 },
    coins: 150,
    clubXp: 0,
    squad: [],
    lineup: [],
    records: {},
    stats: { wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, upgrades: 0, recruits: 0, trophies: 0 },
    claimedMissions: [],
    lastDaily: '',
    dailyStreak: 0,
    settings: { sound: true, vibration: true },
    nextId: 1,
    market: { players: [], refreshedAt: 0 },
  };
}

export function newGame(name: string, color: number, color2: number): GameState {
  const s = blankState(name, color, color2);
  const rng = mulberry32(Date.now() & 0xffffffff);
  const positions: Position[] = ['GK', 'DEF', 'DEF', 'MID', 'ATT'];
  const numbers = [1, 4, 5, 8, 9];
  // A weak starting team: between 18 and 26 on average.
  s.squad = positions.map((pos, i) =>
    createPlayer({ id: `p${s.nextId++}`, rng, rarity: 'common', pos, target: 19 + rng() * 6, number: numbers[i] }),
  );
  s.lineup = s.squad.map((p) => p.id);
  state = s;
  save();
  listeners.forEach((l) => l(s));
  return s;
}

export function findPlayer(id: string): Player | undefined {
  return getState().squad.find((p) => p.id === id);
}

export function lineupPlayers(): Player[] {
  const s = getState();
  return s.lineup.map((id) => s.squad.find((p) => p.id === id)).filter((p): p is Player => !!p);
}
