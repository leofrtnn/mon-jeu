import type { OpponentDef, Player, Position, StageDef } from '../core/types';
import { createPlayer, hashString, mulberry32 } from './players';

interface StageSeed {
  id: string;
  name: string;
  subtitle: string;
  pitch: StageDef['pitch'];
  accent: string;
  ratings: number[];
  teams: [string, number, number][];
  coinBase: number;
  xpBase: number;
  duration: number;
}

const SEEDS: StageSeed[] = [
  {
    id: 'quartier', name: 'Le Quartier', subtitle: 'City stade du bloc B', pitch: 'street', accent: '#ff7a3d',
    ratings: [14, 17, 20, 23], coinBase: 60, xpBase: 30, duration: 90,
    teams: [['Les Gamins du 4e', 0xf2c14e, 0x3b2a10], ['Béton FC', 0x8d99ae, 0x2b2d42], ['Les Lascars', 0xe63946, 0x1d1d1d], ['Boss : Le Roi du Bloc', 0x111111, 0xffd700]],
  },
  {
    id: 'local', name: 'Terrains Locaux', subtitle: 'Le tournoi du dimanche', pitch: 'local', accent: '#6be36b',
    ratings: [25, 29, 33, 37], coinBase: 120, xpBase: 50, duration: 100,
    teams: [['AS Pelouse', 0x2a9d8f, 0xffffff], ['Olympique Mairie', 0x264653, 0xe9c46a], ['US Faubourg', 0xf4a261, 0x222222], ['Boss : Les Vétérans', 0x6c584c, 0xf0ead2]],
  },
  {
    id: 'regional', name: 'Compétition Régionale', subtitle: 'Coupe de la région', pitch: 'regional', accent: '#3dd6ff',
    ratings: [39, 43, 47, 51], coinBase: 230, xpBase: 80, duration: 110,
    teams: [['Racing Vallée', 0x1d3557, 0xa8dadc], ['Stade des Monts', 0x588157, 0xdad7cd], ['FC Littoral', 0x0077b6, 0xffffff], ['Boss : Les Aigles', 0x370617, 0xffba08]],
  },
  {
    id: 'national', name: 'Championnat National', subtitle: 'La grande ligue', pitch: 'national', accent: '#ff3d7f',
    ratings: [53, 57, 61, 65], coinBase: 400, xpBase: 120, duration: 120,
    teams: [['Capitale United', 0x03045e, 0xff006e], ['Lions du Sud', 0xffb703, 0x023047], ['Real Fleuve', 0xffffff, 0x8338ec], ['Boss : Les Titans', 0x14213d, 0xfca311]],
  },
  {
    id: 'europe', name: 'Coupe d\'Europe', subtitle: 'Les nuits européennes', pitch: 'europe', accent: '#8f7bff',
    ratings: [67, 71, 75, 79], coinBase: 680, xpBase: 170, duration: 120,
    teams: [['Dynamo Nord', 0x0466c8, 0xffffff], ['Inter Lagune', 0x001233, 0x5aa9e6], ['Sporting Atlas', 0x2d6a4f, 0xffffff], ['Boss : Galáctico XI', 0xffffff, 0xc9a227]],
  },
  {
    id: 'world', name: 'Championnat du Monde', subtitle: 'Le sommet de la légende', pitch: 'world', accent: '#ffd23d',
    ratings: [81, 84, 87, 90], coinBase: 1100, xpBase: 240, duration: 120,
    teams: [['Samba Stars', 0xffdf00, 0x009c3b], ['La Celeste', 0x75aadb, 0xffffff], ['Die Mannschaft', 0xffffff, 0x111111], ['Boss : Les Légendes', 0xffd23d, 0x111111]],
  },
];

export const STAGES: StageDef[] = SEEDS.map((s, si) => ({
  id: s.id,
  index: si,
  name: s.name,
  subtitle: s.subtitle,
  pitch: s.pitch,
  accent: s.accent,
  opponents: s.teams.map(([name, color, color2], oi): OpponentDef => ({
    id: `${s.id}-${oi}`,
    name: name.replace('Boss : ', ''),
    stageIndex: si,
    index: oi,
    rating: s.ratings[oi],
    color,
    color2,
    boss: oi === s.teams.length - 1,
    coins: Math.round(s.coinBase * (1 + oi * 0.25) * (oi === 3 ? 1.5 : 1)),
    xp: Math.round(s.xpBase * (1 + oi * 0.2)),
    duration: s.duration,
  })),
}));

export const ALL_OPPONENTS: OpponentDef[] = STAGES.flatMap((s) => s.opponents);

export function getOpponent(id: string): OpponentDef | undefined {
  return ALL_OPPONENTS.find((o) => o.id === id);
}

export const LINEUP_SLOTS: Position[] = ['GK', 'DEF', 'DEF', 'MID', 'ATT'];

/** Deterministic AI squad for an opponent. */
export function opponentSquad(op: OpponentDef): Player[] {
  const rng = mulberry32(hashString(op.id));
  return LINEUP_SLOTS.map((pos, i) =>
    createPlayer({
      id: `${op.id}-p${i}`,
      rng,
      rarity: op.rating > 78 ? 'legendary' : op.rating > 60 ? 'epic' : op.rating > 40 ? 'rare' : 'common',
      pos,
      target: op.rating + (rng() - 0.5) * 6,
      number: i === 0 ? 1 : [4, 5, 8, 9][i - 1],
    }),
  );
}

/** Extra clubs that populate the world ranking. */
export const RANKING_CLUBS: { name: string; rating: number }[] = [
  ...ALL_OPPONENTS.map((o) => ({ name: o.name, rating: o.rating })),
  { name: 'Ciudad Azul', rating: 88 },
  { name: 'Bayern Alpes', rating: 79 },
  { name: 'Northern Rovers', rating: 66 },
  { name: 'Ajax Polder', rating: 74 },
  { name: 'Union Banlieue', rating: 24 },
  { name: 'Street Kings', rating: 37 },
];
