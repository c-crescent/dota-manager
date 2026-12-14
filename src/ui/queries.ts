import type { GameState, Series } from '../state/types';
import { teamPlaysOn } from '../systems/activities';

/** The user's next unplayed series with both teams known, today or later. */
export function nextUserSeries(state: GameState): Series | null {
  return (
    state.series
      .filter(
        (s) =>
          s.winner === null &&
          s.day >= state.day &&
          (s.teamA === state.userTeamId || s.teamB === state.userTeamId) &&
          s.teamA !== null &&
          s.teamB !== null,
      )
      .sort((a, b) => a.day - b.day)[0] ?? null
  );
}

export function activitiesLocked(state: GameState): boolean {
  return teamPlaysOn(state, state.userTeamId, state.day);
}

export function userSeries(state: GameState): Series[] {
  return state.series.filter(
    (s) => s.winner !== null && (s.teamA === state.userTeamId || s.teamB === state.userTeamId),
  );
}
