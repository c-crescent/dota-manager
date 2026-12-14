import { ROLE_WEIGHTS } from '../data/roles';
import type { GameState, Player, Team, TeamId } from '../state/types';
import { ATTRIBUTE_KEYS } from '../data/roles';

/** 1-20: how well a player fills their position. */
export function roleRating(p: Player): number {
  const w = ROLE_WEIGHTS[p.position];
  let r = 0;
  for (const k of ATTRIBUTE_KEYS) r += p.attrs[k] * w[k];
  return r;
}

export function teamOf(state: GameState, id: TeamId): Team {
  const t = state.teams.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown team ${id}`);
  return t;
}

/** The 5 starters, in position order. */
export function rosterOf(state: GameState, id: TeamId): Player[] {
  return teamOf(state, id).playerIds.map((pid) => {
    const p = state.players.find((x) => x.id === pid);
    if (!p) throw new Error(`Unknown player ${pid}`);
    return p;
  });
}

/** Average role rating of the starters. Used for seeding and invites. */
export function teamRating(state: GameState, id: TeamId): number {
  const r = rosterOf(state, id);
  return r.reduce((s, p) => s + roleRating(p), 0) / r.length;
}
