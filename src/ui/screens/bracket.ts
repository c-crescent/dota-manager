import { CUP } from '../../data/tournament';
import { seriesScore } from '../../sim/match';
import { teamOf } from '../../sim/ratings';
import { formatDate } from '../../systems/calendar';
import { money } from '../../systems/finances';
import { placeLabel, roundName, seriesById, stageRounds } from '../../systems/tournaments';
import type { GameState, Series, Stage } from '../../state/types';
import { navigate, type ScreenCtx } from '../app';
import { card, empty, table, tabs, teamBadge } from '../components';
import { h } from '../h';

function teamCell(state: GameState, series: Series, side: 'A' | 'B'): HTMLElement {
  const id = side === 'A' ? series.teamA : series.teamB;
  const feed = side === 'A' ? series.feedA : series.feedB;
  const [a, b] = seriesScore(series);
  const done = series.winner !== null;
  const cls = done ? (series.winner === id ? 'winner' : 'loser') : '';
  return h(
    'div',
    { class: `bracket-team ${cls}` },
    id
      ? teamBadge(teamOf(state, id), { full: true })
      : h('span', { class: 'muted' }, feed ? 'Winner of earlier round' : 'TBD'),
    h('span', { class: 'num' }, done ? String(side === 'A' ? a : b) : ''),
  );
}

function stageView(state: GameState, stage: Stage, title: string): HTMLElement {
  const rounds = stageRounds(state, stage);
  const all = stage.seriesIds.map((id) => seriesById(state, id));
  return card(
    title,
    h(
      'div',
      { class: 'bracket' },
      Array.from({ length: rounds }, (_, r) => {
        const inRound = all.filter((s) => s.round === r + 1);
        return h(
          'div',
          { class: 'bracket-round' },
          h('h3', null, `${roundName(stage.kind, r + 1, rounds)} · ${formatDate(inRound[0]?.day ?? 0)}`),
          inRound.map((s) => {
            const userIn = s.teamA === state.userTeamId || s.teamB === state.userTeamId;
            const body = h(
              'div',
              null,
              teamCell(state, s, 'A'),
              teamCell(state, s, 'B'),
              h(
                'div',
                { class: 'bracket-meta' },
                `Bo${s.bestOf}${userIn && s.winner ? ' · view match' : ''}`,
              ),
            );
            return h(
              'div',
              { class: 'bracket-series' },
              userIn && s.winner
                ? h(
                    'a',
                    {
                      href: `#/match/${s.id}`,
                      onclick: (e: Event) => {
                        e.preventDefault();
                        navigate(`match/${s.id}`);
                      },
                    },
                    body,
                  )
                : body,
            );
          }),
        );
      }),
    ),
  );
}

export function bracketScreen({ state, params }: ScreenCtx): HTMLElement {
  if (state.tournaments.length === 0) return card('Bracket', empty('No tournaments yet.'));
  const t =
    state.tournaments.find((x) => x.id === params[0]) ?? state.tournaments[state.tournaments.length - 1]!;

  const picker =
    state.tournaments.length > 1
      ? tabs(
          state.tournaments.map((x) => ({ id: x.id, label: x.name })),
          t.id,
          (id) => navigate(`bracket/${id}`),
        )
      : null;

  const pool = (CUP.prizes[1] ?? 0) + (CUP.prizes[2] ?? 0) + 2 * (CUP.prizes[3] ?? 0);
  return h(
    'div',
    { style: 'display:flex;flex-direction:column;gap:16px' },
    picker,
    card(
      t.name,
      h(
        'p',
        { class: 'muted' },
        `Prize pool ${money(pool)}. Invited: ${t.invited.map((id) => teamOf(state, id).name).join(', ')}. ` +
          `The open qualifier sends ${CUP.qualifier.slotsOut} teams to the main event.`,
      ),
      t.placements.length
        ? table(
            [
              { label: 'Place', cell: (p) => placeLabel(p.place) },
              { label: 'Team', cell: (p) => teamBadge(teamOf(state, p.teamId), { full: true }) },
              { label: 'Prize', class: 'num', cell: (p) => money(p.prize) },
            ],
            t.placements,
            (p) => (p.teamId === state.userTeamId ? 'is-user' : ''),
          )
        : null,
    ),
    t.main
      ? stageView(state, t.main, 'Main event')
      : card('Main event', empty('Seeded when the qualifier ends.')),
    stageView(state, t.qualifier, 'Open qualifier'),
  );
}
