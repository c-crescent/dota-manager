import { CUP } from '../../data/tournament';
import { rosterOf, teamOf } from '../../sim/ratings';
import { ACTIVITIES } from '../../systems/activities';
import { DAYS_PER_MONTH, dayIn, monthOf } from '../../systems/calendar';
import type { Activity } from '../../state/types';
import type { ScreenCtx } from '../app';
import { card } from '../components';
import { h } from '../h';
import { activitiesLocked } from '../queries';

function signed(n: number): string {
  return n > 0 ? `+${n}` : String(n);
}

export function scheduleScreen({ state, store }: ScreenCtx): HTMLElement {
  const locked = activitiesLocked(state);
  const month = monthOf(state.day);
  const user = state.userTeamId;

  const picker = h(
    'div',
    { class: 'activities' },
    (Object.keys(ACTIVITIES) as Activity[]).map((id) => {
      const a = ACTIVITIES[id];
      return h(
        'button',
        {
          class: `activity${state.plan.activity === id && !locked ? ' selected' : ''}`,
          disabled: locked,
          'data-testid': `activity-${id}`,
          onclick: () => store.dispatch({ type: 'setActivity', activity: id }),
        },
        h('strong', null, a.label),
        a.description,
        h(
          'div',
          { class: 'effects' },
          `Fatigue ${signed(a.fatigue)}, morale ${signed(a.morale)}` +
            (a.dev ? `, development +${Math.round(a.dev * 100)}%` : ''),
        ),
      );
    }),
  );

  const cup = state.tournaments.find((x) => x.month === month);
  const days = Array.from({ length: DAYS_PER_MONTH }, (_, i) => dayIn(month, i + 1));
  const calendar = h(
    'div',
    { class: 'calendar' },
    days.map((d) => {
      const events = state.series.filter((s) => s.day === d);
      const mine = events.find((s) => s.teamA === user || s.teamB === user);
      const t = events[0] ? state.tournaments.find((x) => x.id === events[0]?.tournamentId) : null;
      let label: Node | null = null;
      if (mine) {
        const oppId = mine.teamA === user ? mine.teamB : mine.teamA;
        label = h(
          'span',
          { class: 'cal-event user' },
          oppId ? `vs ${teamOf(state, oppId).tag}` : 'Your match',
        );
      } else if (events.length && t) {
        label = h(
          'span',
          { class: 'cal-event' },
          events[0]?.stage === 'main' ? 'Cup main event' : 'Cup qualifier',
        );
      } else if (cup && !cup.main && CUP.main.days.includes(d - dayIn(month, 0))) {
        // The main event is seeded when the qualifier ends; show its days before that.
        label = h('span', { class: 'cal-event' }, 'Cup main event');
      }
      return h(
        'div',
        { class: `cal-day${d < state.day ? ' past' : ''}${d === state.day ? ' today' : ''}` },
        h('span', { class: 'cal-num' }, `Day ${d - dayIn(month, 0)}`),
        label,
      );
    }),
  );

  const roster = rosterOf(state, user);
  const avgFatigue = Math.round(roster.reduce((s, p) => s + p.fatigue, 0) / roster.length);
  const avgMorale = Math.round(roster.reduce((s, p) => s + p.morale, 0) / roster.length);
  const teamState = h(
    'p',
    { 'data-testid': 'team-state' },
    'Team average: fatigue ',
    h('strong', { class: avgFatigue > 70 ? 'bad' : '' }, String(avgFatigue)),
    ', morale ',
    h('strong', null, String(avgMorale)),
    avgFatigue > 70
      ? h('span', { class: 'bad' }, '. Above 70, fatigue hurts match performance: consider resting.')
      : '.',
  );

  return h(
    'div',
    { style: 'display:flex;flex-direction:column;gap:16px' },
    card(
      locked ? "Today's activity (match day)" : "Today's activity",
      locked
        ? h('p', { class: 'muted' }, 'Your team plays today, so training is off. Press Play match.')
        : h('p', { class: 'muted' }, 'Pick what the team does today. It stays selected until you change it.'),
      teamState,
      picker,
    ),
    card(
      `Month ${month}`,
      calendar,
      h('p', { class: 'muted' }, 'Every team recovers 3 fatigue a day. A series played adds 10 fatigue.'),
    ),
  );
}
