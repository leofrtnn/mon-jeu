import type { GameState, MatchResult, OpponentDef, Player, Position, Rarity, StatKey } from './types';
import { STAT_KEYS } from './types';
import { getState, lineupPlayers, update } from './state';
import {
  MAX_LEVEL, RARITY_INFO, createPlayer, mulberry32, playerOverall, upgradeCost, xpForLevel,
} from '../data/players';
import { ALL_OPPONENTS, STAGES, getOpponent } from '../data/world';

// ---------------- Ratings ----------------
export function teamRating(players: Player[] = lineupPlayers()): number {
  if (!players.length) return 0;
  return Math.round(players.reduce((a, p) => a + playerOverall(p), 0) / players.length);
}

// ---------------- Club level ----------------
export function clubLevelInfo(xp = getState().clubXp): { level: number; cur: number; need: number } {
  let level = 1;
  let rest = xp;
  let need = 100;
  while (rest >= need) {
    rest -= need;
    level++;
    need = Math.round(100 * Math.pow(level, 1.3));
  }
  return { level, cur: rest, need };
}

// ---------------- Unlocks ----------------
export function isOpponentUnlocked(op: OpponentDef, s: GameState = getState()): boolean {
  if (op.stageIndex === 0 && op.index === 0) return true;
  const prev = op.index > 0
    ? STAGES[op.stageIndex].opponents[op.index - 1]
    : STAGES[op.stageIndex - 1].opponents[STAGES[op.stageIndex - 1].opponents.length - 1];
  return (s.records[prev.id]?.wins ?? 0) > 0;
}

export function isStageUnlocked(stageIndex: number, s: GameState = getState()): boolean {
  return isOpponentUnlocked(STAGES[stageIndex].opponents[0], s);
}

export function currentStageIndex(s: GameState = getState()): number {
  let idx = 0;
  for (const st of STAGES) if (isStageUnlocked(st.index, s)) idx = st.index;
  return idx;
}

export function nextOpponent(s: GameState = getState()): OpponentDef {
  for (const op of ALL_OPPONENTS) {
    if (isOpponentUnlocked(op, s) && !(s.records[op.id]?.wins > 0)) return op;
  }
  return ALL_OPPONENTS[ALL_OPPONENTS.length - 1];
}

export function stageStars(stageIndex: number, s: GameState = getState()): { stars: number; max: number } {
  const ops = STAGES[stageIndex].opponents;
  return { stars: ops.reduce((a, o) => a + (s.records[o.id]?.stars ?? 0), 0), max: ops.length * 3 };
}

// ---------------- Match rewards ----------------
export interface RewardSummary {
  outcome: 'win' | 'draw' | 'loss';
  coins: number;
  coinsBreakdown: { label: string; value: number }[];
  clubXp: number;
  playerXp: number;
  stars: number;
  newStars: boolean;
  firstWin: boolean;
  levelUps: { name: string; level: number }[];
  unlocked: string | null;
  trophy: string | null;
}

export function starsFor(gf: number, ga: number): number {
  const d = gf - ga;
  if (d <= 0) return 0;
  if (d >= 3) return 3;
  return d;
}

export function applyMatchResult(r: MatchResult): RewardSummary {
  const op = getOpponent(r.opponentId)!;
  const outcome: RewardSummary['outcome'] = r.goalsFor > r.goalsAgainst ? 'win' : r.goalsFor === r.goalsAgainst ? 'draw' : 'loss';
  const s = getState();
  const prevRecord = s.records[op.id];
  const firstWin = outcome === 'win' && !(prevRecord?.wins > 0);
  const stars = r.forfeit ? 0 : starsFor(r.goalsFor, r.goalsAgainst);

  const breakdown: { label: string; value: number }[] = [];
  if (!r.forfeit) {
    const mult = outcome === 'win' ? 1 : outcome === 'draw' ? 0.45 : 0.2;
    breakdown.push({ label: outcome === 'win' ? 'Victoire' : outcome === 'draw' ? 'Match nul' : 'Participation', value: Math.round(op.coins * mult) });
    if (r.goalsFor > 0) breakdown.push({ label: `Buts marqués ×${r.goalsFor}`, value: Math.round(r.goalsFor * op.coins * 0.08) });
    if (r.goalsAgainst === 0 && outcome === 'win') breakdown.push({ label: 'Clean sheet', value: Math.round(op.coins * 0.2) });
    if (firstWin) breakdown.push({ label: 'Première victoire', value: op.coins });
  }
  const coins = breakdown.reduce((a, b) => a + b.value, 0);
  const xpMult = r.forfeit ? 0 : outcome === 'win' ? 1 : outcome === 'draw' ? 0.6 : 0.35;
  const playerXp = Math.round(op.xp * xpMult);
  const clubXp = Math.round(op.xp * xpMult * 1.2);

  const levelUps: RewardSummary['levelUps'] = [];
  let unlocked: string | null = null;
  let trophy: string | null = null;

  update((st) => {
    st.coins += coins;
    st.clubXp += clubXp;
    st.stats.goalsFor += r.goalsFor;
    st.stats.goalsAgainst += r.goalsAgainst;
    if (outcome === 'win') st.stats.wins++;
    else if (outcome === 'draw') st.stats.draws++;
    else st.stats.losses++;
    const rec = st.records[op.id] ?? { opponentId: op.id, stars: 0, wins: 0, played: 0 };
    rec.played++;
    if (outcome === 'win') rec.wins++;
    rec.stars = Math.max(rec.stars, stars);
    st.records[op.id] = rec;

    // Substitutes train too: half the experience.
    for (const p of st.squad) {
      if (st.lineup.includes(p.id)) continue;
      addPlayerXp(p, Math.round(playerXp * 0.5));
    }
    for (const id of st.lineup) {
      const p = st.squad.find((x) => x.id === id);
      if (!p) continue;
      p.matches++;
      p.goals += r.scorers.filter((g) => g === id).length;
      const bonus = r.scorers.filter((g) => g === id).length * Math.round(op.xp * 0.15);
      const before = p.level;
      addPlayerXp(p, playerXp + bonus);
      if (p.level > before) levelUps.push({ name: p.name, level: p.level });
    }

    if (firstWin) {
      if (op.boss) {
        st.stats.trophies++;
        trophy = STAGES[op.stageIndex].name;
      }
      const idx = ALL_OPPONENTS.findIndex((o) => o.id === op.id);
      const nxt = ALL_OPPONENTS[idx + 1];
      if (nxt) unlocked = nxt.stageIndex !== op.stageIndex ? `Nouvelle compétition : ${STAGES[nxt.stageIndex].name}` : `Nouvel adversaire : ${nxt.name}`;
    }
  });

  return {
    outcome, coins, coinsBreakdown: breakdown, clubXp, playerXp, stars,
    newStars: stars > (prevRecord?.stars ?? 0), firstWin, levelUps, unlocked, trophy,
  };
}

export const TRAIN_POINTS_PER_LEVEL = 4;

export function addPlayerXp(p: Player, xp: number): void {
  p.xp += xp;
  while (p.level < MAX_LEVEL && p.xp >= xpForLevel(p.level)) {
    p.xp -= xpForLevel(p.level);
    p.level++;
    p.trainPoints += TRAIN_POINTS_PER_LEVEL;
  }
  if (p.level >= MAX_LEVEL) p.xp = 0;
}

// ---------------- Upgrades ----------------
export function canUpgrade(p: Player, k: StatKey): boolean {
  return p.stats[k] < RARITY_INFO[p.rarity].cap;
}

export function upgradeWithCoins(playerId: string, k: StatKey): boolean {
  const s = getState();
  const p = s.squad.find((x) => x.id === playerId);
  if (!p || !canUpgrade(p, k)) return false;
  const cost = upgradeCost(p.stats[k]);
  if (s.coins < cost) return false;
  update((st) => {
    const pl = st.squad.find((x) => x.id === playerId)!;
    st.coins -= cost;
    pl.stats[k]++;
    st.stats.upgrades++;
  });
  return true;
}

export function upgradeWithPoint(playerId: string, k: StatKey): boolean {
  const p = getState().squad.find((x) => x.id === playerId);
  if (!p || p.trainPoints <= 0 || !canUpgrade(p, k)) return false;
  update((st) => {
    const pl = st.squad.find((x) => x.id === playerId)!;
    pl.trainPoints--;
    pl.stats[k]++;
    st.stats.upgrades++;
  });
  return true;
}

/** Cheapest coin upgrade available for a player (used by "auto" button). */
export function cheapestStat(p: Player): StatKey | null {
  let best: StatKey | null = null;
  for (const k of STAT_KEYS) {
    if (!canUpgrade(p, k)) continue;
    if (p.pos === 'GK' && k === 'shot') continue;
    if (!best || p.stats[k] < p.stats[best]) best = k;
  }
  return best;
}

// ---------------- Recruitment ----------------
export interface PackDef {
  id: string;
  name: string;
  desc: string;
  cost: number;
  stageReq: number;
  odds: Record<Rarity, number>;
  color: string;
}

export const PACKS: PackDef[] = [
  { id: 'street', name: 'Recrue de quartier', desc: 'Des talents bruts repérés dans la rue.', cost: 150, stageReq: 0, odds: { common: 75, rare: 21, epic: 4, legendary: 0 }, color: '#ff7a3d' },
  { id: 'regional', name: 'Détection régionale', desc: 'Les meilleurs espoirs de la région.', cost: 600, stageReq: 2, odds: { common: 25, rare: 55, epic: 17, legendary: 3 }, color: '#3dd6ff' },
  { id: 'elite', name: 'Scout international', desc: 'Des stars venues du monde entier.', cost: 1800, stageReq: 4, odds: { common: 0, rare: 40, epic: 45, legendary: 15 }, color: '#8f7bff' },
  { id: 'legend', name: 'Chasseur de légendes', desc: 'Uniquement des joueurs épiques et légendaires.', cost: 5000, stageReq: 5, odds: { common: 0, rare: 0, epic: 70, legendary: 30 }, color: '#ffd23d' },
];

export const MAX_SQUAD = 20;

export function recruit(packId: string): Player | string {
  const pack = PACKS.find((p) => p.id === packId);
  const s = getState();
  if (!pack) return 'Pack inconnu';
  if (currentStageIndex() < pack.stageReq) return 'Pack verrouillé';
  if (s.coins < pack.cost) return 'Pas assez de pièces';
  if (s.squad.length >= MAX_SQUAD) return `Effectif complet (${MAX_SQUAD} max). Libère un joueur.`;
  const rng = mulberry32((Date.now() ^ (s.nextId * 7919)) >>> 0);
  let roll = rng() * 100;
  let rarity: Rarity = 'common';
  for (const r of ['legendary', 'epic', 'rare', 'common'] as Rarity[]) {
    if (roll < pack.odds[r]) { rarity = r; break; }
    roll -= pack.odds[r];
  }
  // Positions: favour what the squad lacks a bit.
  const positions: Position[] = ['GK', 'DEF', 'DEF', 'MID', 'MID', 'ATT', 'ATT'];
  const pos = positions[Math.floor(rng() * positions.length)];
  const info = RARITY_INFO[rarity];
  // Recruits scale slightly with progression so they stay relevant.
  const stageBoost = Math.min(currentStageIndex(), 5) * 2;
  const target = Math.min(info.cap - 4, info.min + rng() * (info.max - info.min) + stageBoost);
  let player!: Player;
  update((st) => {
    st.coins -= pack.cost;
    player = createPlayer({ id: `p${st.nextId++}`, rng, rarity, pos, target });
    st.squad.push(player);
    st.stats.recruits++;
  });
  return player;
}

export function sellValue(p: Player): number {
  return Math.round(RARITY_INFO[p.rarity].sell * (1 + (p.level - 1) * 0.1));
}

export function releasePlayer(id: string): string | null {
  const s = getState();
  if (s.lineup.includes(id)) return 'Retire-le d\'abord du onze de départ.';
  const p = s.squad.find((x) => x.id === id);
  if (!p) return 'Joueur introuvable';
  const value = sellValue(p);
  update((st) => {
    st.squad = st.squad.filter((x) => x.id !== id);
    st.coins += value;
  });
  return null;
}

export function setLineupSlot(slot: number, playerId: string): void {
  update((st) => {
    const existing = st.lineup.indexOf(playerId);
    if (existing >= 0) {
      // swap the two slots
      [st.lineup[existing], st.lineup[slot]] = [st.lineup[slot], st.lineup[existing]];
    } else {
      st.lineup[slot] = playerId;
    }
  });
}

/** Re-assigns each slot to the best-fitting players by overall. */
export function autoLineup(): void {
  update((st) => {
    const slots: Position[] = ['GK', 'DEF', 'DEF', 'MID', 'ATT'];
    const used = new Set<string>();
    const result: string[] = [];
    // first pass: natural position
    slots.forEach((pos, i) => {
      const best = st.squad
        .filter((p) => !used.has(p.id) && p.pos === pos)
        .sort((a, b) => playerOverall(b) - playerOverall(a))[0];
      if (best) { used.add(best.id); result[i] = best.id; }
    });
    slots.forEach((_, i) => {
      if (result[i]) return;
      const best = st.squad.filter((p) => !used.has(p.id)).sort((a, b) => playerOverall(b) - playerOverall(a))[0];
      if (best) { used.add(best.id); result[i] = best.id; }
    });
    st.lineup = result;
  });
}

// ---------------- Daily bonus ----------------
function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function dailyAvailable(): boolean {
  return getState().lastDaily !== todayKey();
}

export function dailyAmount(): number {
  const s = getState();
  const streak = Math.min(7, s.dailyStreak + 1);
  return Math.round((80 + currentStageIndex() * 120) * (1 + (streak - 1) * 0.15));
}

export function claimDaily(): number {
  if (!dailyAvailable()) return 0;
  const amount = dailyAmount();
  update((st) => {
    const y = new Date();
    y.setDate(y.getDate() - 1);
    const yKey = `${y.getFullYear()}-${y.getMonth() + 1}-${y.getDate()}`;
    st.dailyStreak = st.lastDaily === yKey ? st.dailyStreak + 1 : 1;
    st.lastDaily = todayKey();
    st.coins += amount;
  });
  return amount;
}

// ---------------- Missions ----------------
export interface Mission {
  id: string;
  label: string;
  progress: number;
  goal: number;
  reward: number;
}

function tiered(prefix: string, label: (n: number) => string, value: number, goals: number[], rewards: number[]): Mission[] {
  return goals.map((g, i) => ({ id: `${prefix}-${g}`, label: label(g), progress: Math.min(value, g), goal: g, reward: rewards[i] }));
}

export function allMissions(s: GameState = getState()): Mission[] {
  const bestRating = teamRating();
  return [
    ...tiered('win', (n) => `Gagner ${n} match${n > 1 ? 's' : ''}`, s.stats.wins, [1, 3, 10, 25, 50, 100], [50, 120, 300, 700, 1500, 3000]),
    ...tiered('goal', (n) => `Marquer ${n} buts`, s.stats.goalsFor, [5, 20, 50, 120, 300], [60, 150, 350, 800, 2000]),
    ...tiered('upg', (n) => `Effectuer ${n} améliorations`, s.stats.upgrades, [5, 25, 75, 200], [50, 150, 400, 1000]),
    ...tiered('rec', (n) => `Recruter ${n} joueur${n > 1 ? 's' : ''}`, s.stats.recruits, [1, 5, 15], [80, 300, 900]),
    ...tiered('troph', (n) => `Remporter ${n} trophée${n > 1 ? 's' : ''}`, s.stats.trophies, [1, 3, 6], [300, 1500, 5000]),
    ...tiered('rating', (n) => `Atteindre une note d'équipe de ${n}`, bestRating, [30, 45, 60, 75, 90], [100, 300, 800, 2000, 5000]),
  ];
}

export function visibleMissions(): Mission[] {
  const s = getState();
  const missions = allMissions().filter((m) => !s.claimedMissions.includes(m.id));
  // Only show the first unclaimed tier of each category.
  const seen = new Set<string>();
  return missions.filter((m) => {
    const cat = m.id.split('-')[0];
    if (seen.has(cat)) return false;
    seen.add(cat);
    return true;
  });
}

export function claimableCount(): number {
  return visibleMissions().filter((m) => m.progress >= m.goal).length + (dailyAvailable() ? 1 : 0);
}

export function claimMission(id: string): number {
  const m = allMissions().find((x) => x.id === id);
  const s = getState();
  if (!m || m.progress < m.goal || s.claimedMissions.includes(id)) return 0;
  update((st) => {
    st.claimedMissions.push(id);
    st.coins += m.reward;
  });
  return m.reward;
}

// ---------------- Transfer market (Mercato) ----------------
export const MARKET_SIZE = 4;
export const MARKET_REFRESH_MS = 2 * 60 * 60 * 1000;

const MARKET_ODDS: Record<Rarity, number>[] = [
  { common: 70, rare: 26, epic: 4, legendary: 0 },
  { common: 55, rare: 35, epic: 9, legendary: 1 },
  { common: 30, rare: 50, epic: 17, legendary: 3 },
  { common: 15, rare: 45, epic: 33, legendary: 7 },
  { common: 5, rare: 35, epic: 45, legendary: 15 },
  { common: 0, rare: 25, epic: 50, legendary: 25 },
];
const PRICE_MULT: Record<Rarity, number> = { common: 0.16, rare: 0.22, epic: 0.32, legendary: 0.5 };

export function marketPrice(p: Player): number {
  const o = playerOverall(p);
  return Math.max(60, Math.round((o * o * PRICE_MULT[p.rarity] * (1 + Math.max(0, o - 60) / 20)) / 10) * 10);
}

export function marketRefreshCost(): number {
  return 40 + currentStageIndex() * 60;
}

function generateMarket(st: GameState): Player[] {
  const stage = currentStageIndex(st);
  const rng = mulberry32((Date.now() ^ (st.nextId * 104729)) >>> 0);
  const odds = MARKET_ODDS[stage];
  const positions: Position[] = ['GK', 'DEF', 'MID', 'ATT'];
  const list: Player[] = [];
  for (let i = 0; i < MARKET_SIZE; i++) {
    let roll = rng() * 100;
    let rarity: Rarity = 'common';
    for (const r of ['legendary', 'epic', 'rare', 'common'] as Rarity[]) {
      if (roll < odds[r]) { rarity = r; break; }
      roll -= odds[r];
    }
    const info = RARITY_INFO[rarity];
    const target = Math.min(info.cap - 4, info.min + rng() * (info.max - info.min) + Math.min(stage, 5) * 2);
    // One of each position first, then random.
    const pos = i < positions.length ? positions[i] : positions[Math.floor(rng() * positions.length)];
    list.push(createPlayer({ id: `m${st.nextId++}`, rng, rarity, pos, target }));
  }
  return list;
}

/** Ensures the market exists and refreshes it for free when the timer is over. */
export function ensureMarket(): void {
  const s = getState();
  if (s.market.players.length === 0 || Date.now() - s.market.refreshedAt >= MARKET_REFRESH_MS) {
    update((st) => {
      st.market = { players: generateMarket(st), refreshedAt: Date.now() };
    });
  }
}

export function refreshMarketPaid(): string | null {
  const cost = marketRefreshCost();
  if (getState().coins < cost) return 'Pas assez de pièces';
  update((st) => {
    st.coins -= cost;
    st.market = { players: generateMarket(st), refreshedAt: Date.now() };
  });
  return null;
}

export function buyFromMarket(id: string): Player | string {
  const s = getState();
  const p = s.market.players.find((x) => x.id === id);
  if (!p) return 'Joueur déjà parti';
  const price = marketPrice(p);
  if (s.coins < price) return 'Pas assez de pièces';
  if (s.squad.length >= MAX_SQUAD) return `Effectif complet (${MAX_SQUAD} max). Libère un joueur.`;
  let bought!: Player;
  update((st) => {
    st.coins -= price;
    st.market.players = st.market.players.filter((x) => x.id !== id);
    bought = { ...p, id: `p${st.nextId++}` };
    st.squad.push(bought);
    st.stats.recruits++;
  });
  return bought;
}
