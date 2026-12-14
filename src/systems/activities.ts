import { ATTRIBUTE_KEYS, ROLE_WEIGHTS } from '../data/roles';
import type { Rng } from '../sim/rng';
import type { Activity, GameState, Player, TeamId } from '../state/types';

export interface Effect {
  fatigue: number;
  morale: number;
  dev: number;
}

export const ACTIVITIES: Record<Activity, Effect & { label: string; description: string }> = {
  train: {
    label: 'Train',
    description: 'Most development, but tiring and a bit of a grind.',
    fatigue: 8,
    morale: -2,
    dev: 0.2,
  },
  scrim: {
    label: 'Scrim',
    description: 'Some development, keeps spirits up, moderately tiring.',
    fatigue: 6,
    morale: 2,
    dev: 0.08,
  },
  rest: {
    label: 'Rest',
    description: 'Recover fatigue and lift morale. No development.',
    fatigue: -15,
    morale: 4,
    dev: 0,
  },
};

/** Per series played. */
export const MATCH_EFFECT = { fatigue: 10, moraleWin: 6, moraleLoss: -6, dev: 0.05 };
export const DAILY_RECOVERY = 3;
/** AI teams rest when their average fatigue is above this. */
export const AI_REST_THRESHOLD = 60;

export function clamp100(x: number): number {
  return Math.max(0, Math.min(100, x));
}

/** Turns whole points of development into +1s on attributes, weighted by the player's role. */
export function spendDevelopment(p: Player, rng: Rng): void {
  while (p.devProgress >= 1) {
    p.devProgress -= 1;
    const w = ROLE_WEIGHTS[p.position];
    const options = ATTRIBUTE_KEYS.filter((k) => w[k] > 0 && p.attrs[k] < 20).map((k) => ({
      item: k,
      weight: w[k],
    }));
    if (options.length === 0) {
      p.devProgress = 0;
      return;
    }
    const k = rng.weighted(options);
    p.attrs[k] += 1;
  }
}

export function applyEffect(p: Player, e: Effect, rng: Rng): void {
  p.fatigue = clamp100(p.fatigue + e.fatigue);
  p.morale = clamp100(p.morale + e.morale);
  p.devProgress += e.dev;
  spendDevelopment(p, rng);
}

export function teamPlaysOn(state: GameState, teamId: TeamId, day: number): boolean {
  return state.series.some(
    (s) => s.day === day && s.winner === null && (s.teamA === teamId || s.teamB === teamId),
  );
}

export function chooseAiActivity(players: Player[], rng: Rng): Activity {
  const avg = players.reduce((s, p) => s + p.fatigue, 0) / players.length;
  if (avg > AI_REST_THRESHOLD) return 'rest';
  return rng.chance(0.5) ? 'train' : 'scrim';
}

/** Tick stage: every team that isn't playing today does its activity. */
export function activitiesStage(state: GameState, rng: Rng): void {
  for (const team of state.teams) {
    if (teamPlaysOn(state, team.id, state.day)) continue;
    const players = state.players.filter((p) => p.teamId === team.id);
    const activity = team.isUser ? state.plan.activity : chooseAiActivity(players, rng);
    for (const p of players) applyEffect(p, ACTIVITIES[activity], rng);
  }
}

/** Tick stage: natural fatigue recovery every day. */
export function recoveryStage(state: GameState): void {
  for (const p of state.players) {
    p.fatigue = clamp100(p.fatigue - DAILY_RECOVERY);
    p.morale = clamp100(p.morale);
  }
}
