import { Rng } from '../sim/rng';
import type { GameState } from '../state/types';

export type TickStage = (state: GameState, rng: Rng) => void;

/** Stages run in this order every day. Each mutates the working copy made by tickDay. */
export const stages: { name: string; run: TickStage }[] = [
  { name: 'activities', run: () => {} },
  { name: 'matches', run: () => {} },
  { name: 'tournaments', run: () => {} },
  { name: 'events', run: () => {} },
  { name: 'recovery', run: () => {} },
  {
    name: 'advance',
    run: (s) => {
      s.day += 1;
    },
  },
  { name: 'finances', run: () => {} },
  { name: 'schedule', run: () => {} },
];

/** Plays one day. Pure from the outside: the input state is not changed. */
export function tickDay(state: GameState): GameState {
  const next = structuredClone(state);
  const rng = new Rng(next.rng);
  for (const stage of stages) stage.run(next, rng);
  next.rng = rng.state;
  return next;
}
