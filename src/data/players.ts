import type { Player, Position, Rarity, Stats, StatKey } from '../core/types';
import { STAT_KEYS } from '../core/types';

export const FIRST_NAMES = [
  'Kylan', 'Moussa', 'Enzo', 'Rayan', 'Lucas', 'Yanis', 'Ilyes', 'Nolan', 'Sami', 'Hugo',
  'Diego', 'Malik', 'Theo', 'Adama', 'Nathan', 'Bilal', 'Liam', 'Marco', 'Kenzo', 'Jules',
  'Ousmane', 'Tiago', 'Ryad', 'Mehdi', 'Axel', 'Noah', 'Ibrahim', 'Leo', 'Joao', 'Kais',
  'Sacha', 'Amine', 'Bruno', 'Ethan', 'Mamadou', 'Rafael', 'Timeo', 'Yassine', 'Gabriel', 'Nils',
  'Ismaël', 'Wassim', 'Matteo', 'Cheick', 'Aymeric', 'Lenny', 'Djibril', 'Anis', 'Soan', 'Mathis',
  'Kevin', 'Luca', 'Dani', 'Andrés', 'Nicolò', 'Lorenzo', 'Emeka', 'Kofi', 'Yaya', 'Seydou',
  'Hamza', 'Rayane', 'Zinedine', 'Thiago', 'Pablo', 'Iker', 'Jonas', 'Erling', 'Mats', 'Viktor',
  'Kai', 'Jamal', 'Bukayo', 'Declan', 'Marcus', 'Federico', 'Khvicha', 'Hakim', 'Achraf', 'Youssef',
  'Takumi', 'Kaoru', 'Min-jae', 'Heung', 'Santiago', 'Lautaro', 'Enzo', 'Vinicius', 'Rodrygo', 'Endrick',
];

export const LAST_NAMES = [
  'Diallo', 'Martin', 'Benali', 'Silva', 'Traore', 'Moreau', 'Koné', 'Rossi', 'Garcia', 'Lefebvre',
  'Haddad', 'Mendes', 'Camara', 'Petit', 'Okafor', 'Duval', 'Santos', 'Fofana', 'Laurent', 'Bakari',
  'Ferreira', 'Mbappa', 'Nunez', 'Girard', 'Sylla', 'Costa', 'Rocher', 'Touré', 'Blanc', 'Kanté',
  'Ndiaye', 'Cissé', 'Keita', 'Doumbia', 'Bamba', 'Mendy', 'Gomes', 'Moreira', 'Alves', 'Pereira',
  'Romano', 'Bianchi', 'Esposito', 'Fernández', 'López', 'Herrera', 'Castillo', 'Vargas', 'Müller', 'Schmidt',
  'Weber', 'Jansen', 'De Vries', 'Bakker', 'Novak', 'Kovač', 'Horvat', 'Petrov', 'Ivanov', 'Nowak',
  'Okoye', 'Mensah', 'Boateng', 'Asante', 'Ziani', 'Brahimi', 'Amrani', 'El Idrissi', 'Tanaka', 'Suzuki',
  'Kim', 'Park', 'Da Silva', 'Oliveira', 'Rodríguez', 'Martínez', 'Dubois', 'Fontaine', 'Mercier', 'Lambert',
];

export const RARITY_INFO: Record<Rarity, { label: string; cap: number; color: string; min: number; max: number; sell: number }> = {
  common: { label: 'Commun', cap: 60, color: '#9aa7c7', min: 20, max: 38, sell: 40 },
  rare: { label: 'Rare', cap: 76, color: '#3da5ff', min: 36, max: 56, sell: 180 },
  epic: { label: 'Épique', cap: 90, color: '#b45cff', min: 54, max: 72, sell: 600 },
  legendary: { label: 'Légendaire', cap: 99, color: '#ffc531', min: 70, max: 84, sell: 2000 },
};

export const RARITY_ORDER: Rarity[] = ['common', 'rare', 'epic', 'legendary'];

export const POSITION_LABEL: Record<Position, string> = {
  GK: 'Gardien',
  DEF: 'Défenseur',
  MID: 'Milieu',
  ATT: 'Attaquant',
};

export const STAT_LABEL: Record<StatKey, string> = {
  speed: 'Vitesse',
  shot: 'Tir',
  pass: 'Passe',
  defense: 'Défense',
  stamina: 'Endurance',
};

export const STAT_SHORT: Record<StatKey, string> = {
  speed: 'VIT',
  shot: 'TIR',
  pass: 'PAS',
  defense: 'DEF',
  stamina: 'END',
};

/** Weights per position used to compute the overall rating. */
const WEIGHTS: Record<Position, Stats> = {
  GK: { speed: 0.15, shot: 0, pass: 0.15, defense: 0.55, stamina: 0.15 },
  DEF: { speed: 0.2, shot: 0.05, pass: 0.2, defense: 0.4, stamina: 0.15 },
  MID: { speed: 0.2, shot: 0.15, pass: 0.35, defense: 0.15, stamina: 0.15 },
  ATT: { speed: 0.3, shot: 0.4, pass: 0.15, defense: 0.05, stamina: 0.1 },
};

/** Stat emphasis used when generating a player for a position (multipliers around 1). */
const FOCUS: Record<Position, Stats> = {
  GK: { speed: 0.85, shot: 0.6, pass: 0.95, defense: 1.2, stamina: 1 },
  DEF: { speed: 0.95, shot: 0.75, pass: 0.95, defense: 1.18, stamina: 1.05 },
  MID: { speed: 1, shot: 0.95, pass: 1.15, defense: 0.92, stamina: 1.05 },
  ATT: { speed: 1.12, shot: 1.18, pass: 0.95, defense: 0.7, stamina: 0.95 },
};

export function overall(stats: Stats, pos: Position): number {
  const w = WEIGHTS[pos];
  let sum = 0;
  for (const k of STAT_KEYS) sum += stats[k] * w[k];
  return Math.round(sum);
}

export function playerOverall(p: Player): number {
  return overall(p.stats, p.pos);
}

export function statCap(p: Player): number {
  return RARITY_INFO[p.rarity].cap;
}

// ---------- RNG ----------
export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function pick<T>(rng: Rng, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function randomName(rng: Rng): string {
  return `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`;
}

/** Generates stats around a target average with a positional focus. */
export function generateStats(rng: Rng, target: number, pos: Position, cap = 99): Stats {
  const f = FOCUS[pos];
  const s = {} as Stats;
  for (const k of STAT_KEYS) {
    const v = target * f[k] + (rng() - 0.5) * 10;
    s[k] = Math.max(5, Math.min(cap, Math.round(v)));
  }
  return s;
}

export function createPlayer(opts: {
  id: string;
  rng: Rng;
  rarity: Rarity;
  pos: Position;
  target?: number;
  number?: number;
  name?: string;
}): Player {
  const { rng, rarity, pos } = opts;
  const info = RARITY_INFO[rarity];
  const target = opts.target ?? info.min + rng() * (info.max - info.min);
  return {
    id: opts.id,
    name: opts.name ?? randomName(rng),
    pos,
    rarity,
    level: 1,
    xp: 0,
    trainPoints: 0,
    number: opts.number ?? 2 + Math.floor(rng() * 28),
    stats: generateStats(rng, target, pos, info.cap),
    look: {
      skin: Math.floor(rng() * 6),
      hair: Math.floor(rng() * 6),
      hairColor: Math.floor(rng() * 5),
    },
    goals: 0,
    matches: 0,
  };
}

export function xpForLevel(level: number): number {
  return Math.round(30 * Math.pow(level, 1.25));
}

export const MAX_LEVEL = 30;

export function upgradeCost(value: number): number {
  return Math.round(5 + value * value * 0.025);
}
