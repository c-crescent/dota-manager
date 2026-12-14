import { Rng } from '../sim/rng';
import type { GameState } from '../state/types';
import { activitiesStage, recoveryStage } from './activities';
import { financesStage } from './finances';
import { matchesStage } from './matches';
import { scheduleStage } from './schedule';
import { tournamentsStage } from './tournaments';

export type TickStage = (state: GameState, rng: Rng) => void;

/** Stages run in this order every day. Each mutates the working copy made by tickDay. */
export const stages: { name: string; run: TickStage }[] = [
  { name: 'activities', run: activitiesStage },
  { name: 'matches', run: matchesStage },
  { name: 'tournaments', run: (s) => tournamentsStage(s) },
  { name: 'events', run: () => {} }, // Random events arrive in 0.9.
  { name: 'recovery', run: (s) => recoveryStage(s) },
  {
    name: 'advance',
    run: (s) => {
      s.day += 1;
    },
  },
  { name: 'finances', run: (s) => financesStage(s) },
  { name: 'schedule', run: (s) => scheduleStage(s) },
];

/** Plays one day. Pure from the outside: the input state is not changed. */
export function tickDay(state: GameState): GameState {
  const next = structuredClone(state);
  const rng = new Rng(next.rng);
  for (const stage of stages) stage.run(next, rng);
  next.rng = rng.state;
  return next;
}

export function tickDays(state: GameState, days: number): GameState {
  let s = state;
  for (let i = 0; i < days; i++) s = tickDay(s);
  return s;
}
