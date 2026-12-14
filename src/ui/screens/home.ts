import { teamOf } from '../../sim/ratings';
import { formatDate } from '../../systems/calendar';
import { money } from '../../systems/finances';
import { seriesLabel } from '../../systems/matches';
import type { ScreenCtx } from '../app';
import { card, table } from '../components';
import { h } from '../h';
import { nextUserSeries } from '../queries';

export function homeScreen({ state }: ScreenCtx): HTMLElement {
  const next = nextUserSeries(state);
  const opp = next
    ? teamOf(state, (next.teamA === state.userTeamId ? next.teamB : next.teamA) as string)
    : null;
  const messages = [...state.inbox].reverse();
  const recent = [...state.ledger].reverse().slice(0, 6);

  return h(
    'div',
    { class: 'grid-2' },
    card(
      'Inbox',
      h(
        'div',
        { class: 'inbox', 'data-testid': 'inbox' },
        messages.map((m) =>
          h(
            'article',
            { class: `message ${m.kind}` },
            h(
              'div',
              { class: 'message-head' },
              m.title,
              h('span', { class: 'message-day' }, formatDate(m.day)),
            ),
            h('div', null, m.body),
          ),
        ),
      ),
    ),
    h(
      'div',
      { style: 'display:flex;flex-direction:column;gap:16px' },
      card(
        'Next match',
        next && opp
          ? h(
              'div',
              null,
              h('p', null, h('strong', null, `vs ${opp.name}`), ` on ${formatDate(next.day)}`),
              h('p', { class: 'muted' }, seriesLabel(state, next)),
              h(
                'p',
                { class: 'muted' },
                next.day === state.day
                  ? 'Today! Press Play match to play it.'
                  : `In ${next.day - state.day} day${next.day - state.day === 1 ? '' : 's'}.`,
              ),
            )
          : h(
              'p',
              { class: 'muted' },
              'No match scheduled. Check the Bracket for how the Cup is going, or train for next month.',
            ),
      ),
      card(
        'Money',
        h(
          'p',
          null,
          'Balance: ',
          h('strong', { class: state.balance < 0 ? 'bad' : '' }, money(state.balance)),
        ),
        recent.length
          ? table(
              [
                { label: 'Date', cell: (e) => formatDate(e.day) },
                { label: 'Item', cell: (e) => e.label },
                {
                  label: 'Amount',
                  class: 'num',
                  cell: (e) => h('span', { class: e.amount < 0 ? 'bad' : 'good' }, money(e.amount)),
                },
              ],
              recent,
            )
          : h('p', { class: 'muted' }, 'Salaries are paid on the 1st of each month.'),
      ),
    ),
  );
}
