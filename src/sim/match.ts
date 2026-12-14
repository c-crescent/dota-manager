import { hero } from '../data/heroes';
import type { GameResult, GameState, Phase, Pick, Player, Series, TeamId, Tier } from '../state/types';
import { PHASES } from '../state/types';
import { comfortOf, runDraft } from './draft';
import { buildLog, type LogPhase } from './log';
import { roleRating, rosterOf, teamOf } from './ratings';
import type { Rng } from './rng';

/** Tuned against src/sim/balance.test.ts. */
export const SIM = {
  K: 4,
  SIGMA: 0.6,
  PHASE_WEIGHTS: { laning: 0.25, mid: 0.35, late: 0.4 } as Record<Phase, number>,
};

export const TIER_MULT: Record<Tier, number> = { S: 1.06, A: 1.03, B: 1, C: 0.97, D: 0.94 };
export const OFF_ROLE_MULT = 0.9;

/** 1 up to 70 fatigue, then down to 0.85 at 100; morale 0-100 maps to 0.92-1. */
export function stateMult(p: Player): number {
  const fatigue = p.fatigue <= 70 ? 1 : 1 - (0.15 * (Math.min(100, p.fatigue) - 70)) / 30;
  const morale = 0.92 + (0.08 * p.morale) / 100;
  return fatigue * morale;
}

/** A phase rating of 1-5 gives 0.90-1.10. */
export function phaseMult(rating: number): number {
  return 1 + 0.05 * (rating - 3);
}

export function comfortMult(comfort: number): number {
  return 0.9 + (0.1 * comfort) / 100;
}

export function pickStrength(state: GameState, player: Player, pick: Pick, phase: Phase): number {
  const h = hero(pick.heroId);
  return (
    roleRating(player) *
    phaseMult(h.phase[phase]) *
    TIER_MULT[state.meta[h.id] ?? h.tier] *
    comfortMult(comfortOf(player, h.id)) *
    stateMult(player) *
    (pick.offRole ? OFF_ROLE_MULT : 1)
  );
}

function sideStrength(state: GameState, roster: Player[], picks: Pick[], phase: Phase): number {
  let s = 0;
  for (const pick of picks) {
    const p = roster.find((x) => x.id === pick.playerId);
    if (p) s += pickStrength(state, p, pick, phase);
  }
  return s;
}

export function playGame(
  state: GameState,
  rng: Rng,
  teamA: TeamId,
  teamB: TeamId,
  keepLog: boolean,
): GameResult {
  const rosterA = rosterOf(state, teamA);
  const rosterB = rosterOf(state, teamB);
  const picks = runDraft(state, rng, rosterA, rosterB);
  const picksA = picks.filter((p) => p.teamId === teamA);
  const picksB = picks.filter((p) => p.teamId === teamB);

  let advantage = 0;
  const phases: GameResult['phases'] = [];
  const logPhases: LogPhase[] = [];
  for (const phase of PHASES) {
    const sA = sideStrength(state, rosterA, picksA, phase);
    const sB = sideStrength(state, rosterB, picksB, phase);
    const delta = ((sA - sB) / (sA + sB)) * SIM.K + rng.normal(0, SIM.SIGMA);
    const contribution = delta * SIM.PHASE_WEIGHTS[phase];
    logPhases.push({ name: phase, contribution, before: advantage, delta });
    advantage += contribution;
    phases.push({ name: phase, strengthA: sA, strengthB: sB, advantage });
  }
  if (advantage === 0) advantage = rng.chance(0.5) ? 1e-6 : -1e-6;
  const winnerSide = advantage > 0 ? 'A' : 'B';

  const result: GameResult = {
    teamA,
    teamB,
    winner: winnerSide === 'A' ? teamA : teamB,
    picks,
    phases,
  };
  if (keepLog) {
    const toLog = (ps: Pick[], roster: Player[]) =>
      ps.map((p) => ({
        handle: roster.find((x) => x.id === p.playerId)?.handle ?? '?',
        hero: hero(p.heroId).name,
      }));
    result.log = buildLog(
      rng,
      {
        tagA: teamOf(state, teamA).tag,
        tagB: teamOf(state, teamB).tag,
        picksA: toLog(picksA, rosterA),
        picksB: toLog(picksB, rosterB),
      },
      logPhases,
      winnerSide,
    );
  }
  return result;
}

/** Plays a whole series into `series` (games and winner). */
export function playSeries(state: GameState, rng: Rng, series: Series, keepLog: boolean): void {
  const { teamA, teamB } = series;
  if (!teamA || !teamB) throw new Error(`Series ${series.id} is missing a team`);
  const need = Math.ceil(series.bestOf / 2);
  let winsA = 0;
  let winsB = 0;
  series.games = [];
  while (winsA < need && winsB < need) {
    const g = playGame(state, rng, teamA, teamB, keepLog);
    series.games.push(g);
    if (g.winner === teamA) winsA++;
    else winsB++;
  }
  series.winner = winsA > winsB ? teamA : teamB;
}

export function seriesScore(series: Series): [number, number] {
  let a = 0;
  let b = 0;
  for (const g of series.games) {
    if (g.winner === series.teamA) a++;
    else b++;
  }
  return [a, b];
}
