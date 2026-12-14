import { generateWorld } from '../gen/world';
import type { GameState, TeamId } from '../state/types';
import { ATTRIBUTE_KEYS } from '../data/roles';

/** Test helper: a world where team A's and team B's players all have flat attributes. */
export function duelState(levelA: number, levelB: number, seed: string | number = 'duel') {
  const state = generateWorld({
    teamName: 'Alpha',
    tag: 'ALP',
    colors: { primary: '#fff', secondary: '#000' },
    seed,
  });
  const a = state.teams[0]?.id as TeamId;
  const b = state.teams[1]?.id as TeamId;
  for (const p of state.players) {
    const level = p.teamId === a ? levelA : p.teamId === b ? levelB : null;
    if (level === null) continue;
    for (const k of ATTRIBUTE_KEYS) p.attrs[k] = level;
    p.fatigue = 0;
    p.morale = 70;
  }
  return { state: state as GameState, a, b };
}
