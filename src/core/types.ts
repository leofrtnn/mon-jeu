export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export type Position = 'GK' | 'DEF' | 'MID' | 'ATT';
export type StatKey = 'speed' | 'shot' | 'pass' | 'defense' | 'stamina';

export const STAT_KEYS: StatKey[] = ['speed', 'shot', 'pass', 'defense', 'stamina'];

export interface Stats {
  speed: number;
  shot: number;
  pass: number;
  defense: number;
  stamina: number;
}

export interface Look {
  skin: number; // index into skin palette
  hair: number; // hair style index
  hairColor: number;
}

export interface Player {
  id: string;
  name: string;
  pos: Position;
  rarity: Rarity;
  level: number;
  xp: number;
  trainPoints: number;
  number: number;
  stats: Stats;
  look: Look;
  goals: number;
  matches: number;
}

export interface MatchRecord {
  opponentId: string;
  stars: number; // best stars 0..3
  wins: number;
  played: number;
}

export interface GameState {
  version: number;
  created: number;
  club: { name: string; color: number; color2: number };
  coins: number;
  clubXp: number;
  squad: Player[];
  lineup: string[]; // 5 player ids: GK, DEF, DEF, MID, ATT
  records: Record<string, MatchRecord>;
  stats: {
    wins: number;
    draws: number;
    losses: number;
    goalsFor: number;
    goalsAgainst: number;
    upgrades: number;
    recruits: number;
    trophies: number;
  };
  claimedMissions: string[];
  lastDaily: string;
  dailyStreak: number;
  settings: { sound: boolean; vibration: boolean };
  nextId: number;
  market: { players: Player[]; refreshedAt: number };
}

export interface OpponentDef {
  id: string;
  name: string;
  stageIndex: number;
  index: number;
  rating: number;
  color: number;
  color2: number;
  boss: boolean;
  coins: number;
  xp: number;
  duration: number; // seconds
}

export interface StageDef {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  pitch: 'street' | 'local' | 'regional' | 'national' | 'europe' | 'world';
  accent: string;
  opponents: OpponentDef[];
}

export interface MatchResult {
  opponentId: string;
  goalsFor: number;
  goalsAgainst: number;
  scorers: string[]; // player ids of own goals scored
  forfeit: boolean;
}
