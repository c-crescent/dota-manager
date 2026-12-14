import type { GameState } from './types';

/** Deterministic ids from a counter kept in the state. */
export function newId(state: GameState, prefix: string): string {
  const id = `${prefix}${state.nextId}`;
  state.nextId += 1;
  return id;
}
