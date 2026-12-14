import { teamOf } from '../sim/ratings';
import type { GameState } from '../state/types';
import { activitiesLocked, nextUserSeries } from './queries';
import { formatDate } from '../systems/calendar';
import { money } from '../systems/finances';
import { seriesLabel } from '../systems/matches';
import { button, teamBadge } from './components';
import { h } from './h';
import { newGameScreen } from './screens/newGame';
import { SCREENS, type ScreenId } from './screens';
import type { Store } from './store';
import { ACTIVITIES } from '../systems/activities';

export interface ScreenCtx {
  state: GameState;
  store: Store;
  params: string[];
  /** Runs before the next render, e.g. to stop a timer. */
  onCleanup: (fn: () => void) => void;
}

const NAV: { id: ScreenId; label: string }[] = [
  { id: 'home', label: 'Home / Inbox' },
  { id: 'roster', label: 'Roster' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'match', label: 'Match' },
  { id: 'bracket', label: 'Bracket' },
];

function parseHash(): { id: ScreenId; params: string[] } {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const id = (parts[0] ?? 'home') as ScreenId;
  return { id: id in SCREENS ? id : 'home', params: parts.slice(1) };
}

export function navigate(path: string): void {
  if (location.hash === `#/${path}`) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = `#/${path}`;
}

export function mountApp(root: HTMLElement, store: Store): void {
  let cleanups: (() => void)[] = [];

  const render = () => {
    for (const fn of cleanups) fn();
    cleanups = [];
    root.replaceChildren();
    const state = store.state;
    if (!state) {
      document.documentElement.style.removeProperty('--team');
      root.appendChild(newGameScreen(store));
      return;
    }
    const user = teamOf(state, state.userTeamId);
    document.documentElement.style.setProperty('--team', user.colors.primary);
    document.documentElement.style.setProperty('--team-2', user.colors.secondary);

    const { id, params } = parseHash();
    const ctx: ScreenCtx = { state, store, params, onCleanup: (fn) => cleanups.push(fn) };
    root.appendChild(
      h(
        'div',
        { class: 'app' },
        h(
          'nav',
          { class: 'nav' },
          h('div', { class: 'nav-brand' }, teamBadge(user, { full: true })),
          NAV.map((n) => h('a', { href: `#/${n.id}`, class: n.id === id ? 'active' : '' }, n.label)),
          h('div', { class: 'nav-spacer' }),
          h(
            'a',
            {
              href: '#/home',
              class: 'nav-quit',
              onclick: (e: Event) => {
                e.preventDefault();
                if (confirm('Start a new game? Your current save will be deleted.'))
                  store.dispatch({ type: 'quit' });
              },
            },
            'New game',
          ),
        ),
        topbar(state, store),
        h('main', { class: 'content' }, SCREENS[id](ctx)),
      ),
    );
  };

  store.subscribe((state, action) => {
    if (action?.type === 'advanceDay' && state && state.lastUserSeries.length > 0) {
      navigate(`match/${state.lastUserSeries[state.lastUserSeries.length - 1]}`);
      return;
    }
    if (action?.type === 'newGame') {
      navigate('home');
      return;
    }
    render();
  });
  window.addEventListener('hashchange', render);
  render();
}

function topbar(state: GameState, store: Store): HTMLElement {
  const next = nextUserSeries(state);
  const locked = activitiesLocked(state);
  const opp = next
    ? teamOf(state, (next.teamA === state.userTeamId ? next.teamB : next.teamA) as string)
    : null;
  return h(
    'header',
    { class: 'topbar' },
    h('div', { class: 'stat' }, 'Date', h('strong', { 'data-testid': 'date' }, formatDate(state.day))),
    h(
      'div',
      { class: 'stat' },
      'Balance',
      h('strong', { 'data-testid': 'balance', class: state.balance < 0 ? 'bad' : '' }, money(state.balance)),
    ),
    h(
      'div',
      { class: 'stat' },
      'Next match',
      h(
        'strong',
        null,
        next && opp
          ? `${next.day === state.day ? 'Today' : `In ${next.day - state.day} days`} vs ${opp.tag}`
          : 'None scheduled',
      ),
    ),
    h(
      'div',
      { class: 'stat' },
      'Today',
      h('strong', null, locked ? 'Match day' : ACTIVITIES[state.plan.activity].label),
    ),
    h('div', { class: 'grow' }),
    next && next.day === state.day ? h('span', { class: 'muted' }, seriesLabel(state, next)) : null,
    button(locked ? 'Play match' : 'Advance Day', () => store.dispatch({ type: 'advanceDay' }), {
      class: 'btn primary',
      'data-testid': 'advance',
    }),
  );
}
