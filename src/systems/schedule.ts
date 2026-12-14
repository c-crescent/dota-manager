import { teamOf } from '../sim/ratings';
import type { GameState } from '../state/types';
import { isFirstOfMonth, monthOf } from './calendar';
import { postMessage } from './inbox';
import { seriesLabel } from './matches';
import { scheduleCup } from './tournaments';

/** Tick stage (after the day advances): schedules a new month's Cup and posts match-day notices. */
export function scheduleStage(state: GameState): void {
  const month = monthOf(state.day);
  if (isFirstOfMonth(state.day) && !state.tournaments.some((t) => t.month === month))
    scheduleCup(state, month);

  for (const s of state.series) {
    if (s.day !== state.day || s.winner !== null) continue;
    if (s.teamA !== state.userTeamId && s.teamB !== state.userTeamId) continue;
    const oppId = s.teamA === state.userTeamId ? s.teamB : s.teamA;
    if (!oppId) continue;
    postMessage(
      state,
      'match',
      `Match day: vs ${teamOf(state, oppId).name}`,
      `${seriesLabel(state, s)}. Training is off today; Advance Day plays the series.`,
    );
  }
}
