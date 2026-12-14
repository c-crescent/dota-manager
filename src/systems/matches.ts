import { playSeries, seriesScore } from '../sim/match';
import { teamOf } from '../sim/ratings';
import type { Rng } from '../sim/rng';
import type { GameState, Series, TeamId } from '../state/types';
import { applyEffect, MATCH_EFFECT } from './activities';
import { postMessage } from './inbox';
import { roundName, stageRounds } from './tournaments';

export function seriesLabel(state: GameState, s: Series): string {
  const t = state.tournaments.find((x) => x.id === s.tournamentId);
  if (!t) return `Bo${s.bestOf}`;
  const stage = s.stage === 'main' ? t.main : t.qualifier;
  const rounds = stage ? stageRounds(state, stage) : s.round;
  return `${t.name}, ${roundName(s.stage, s.round, rounds)} (Bo${s.bestOf})`;
}

function applyMatchEffects(state: GameState, teamId: TeamId, won: boolean, rng: Rng): void {
  for (const p of state.players) {
    if (p.teamId !== teamId) continue;
    applyEffect(
      p,
      {
        fatigue: MATCH_EFFECT.fatigue,
        morale: won ? MATCH_EFFECT.moraleWin : MATCH_EFFECT.moraleLoss,
        dev: MATCH_EFFECT.dev,
      },
      rng,
    );
  }
}

/** Tick stage: plays every series scheduled today, in schedule order. */
export function matchesStage(state: GameState, rng: Rng): void {
  state.lastUserSeries = [];
  for (const s of state.series) {
    if (s.day !== state.day || s.winner !== null || !s.teamA || !s.teamB) continue;
    const userIn = s.teamA === state.userTeamId || s.teamB === state.userTeamId;
    playSeries(state, rng, s, userIn);
    applyMatchEffects(state, s.teamA, s.winner === s.teamA, rng);
    applyMatchEffects(state, s.teamB, s.winner === s.teamB, rng);
    if (userIn) {
      state.lastUserSeries.push(s.id);
      const won = s.winner === state.userTeamId;
      const opp = teamOf(state, s.teamA === state.userTeamId ? s.teamB : s.teamA);
      const [a, b] = seriesScore(s);
      const score = s.teamA === state.userTeamId ? `${a}-${b}` : `${b}-${a}`;
      postMessage(
        state,
        'match',
        `${won ? 'Win' : 'Loss'} vs ${opp.name} (${score})`,
        `${seriesLabel(state, s)}. ${won ? 'Good work: the team moves on.' : 'The team is out of this stage.'}`,
      );
    }
  }
}
