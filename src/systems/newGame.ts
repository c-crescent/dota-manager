import { REGION_NAME } from '../data/names';
import { generateWorld, type NewGameOptions } from '../gen/world';
import { teamOf } from '../sim/ratings';
import type { GameState } from '../state/types';
import { postMessage } from './inbox';
import { scheduleCup } from './tournaments';

export function newGame(opts: NewGameOptions): GameState {
  const state = generateWorld(opts);
  const team = teamOf(state, state.userTeamId);
  postMessage(
    state,
    'info',
    `Welcome to ${team.name}`,
    `You manage a Tier 3 team in ${REGION_NAME}. Each day, pick Train, Scrim or Rest on the Schedule, then Advance Day. ` +
      `Salaries are paid on the 1st of each month, and prize money arrives when a tournament ends.`,
  );
  scheduleCup(state, 1);
  return state;
}
