import { hero } from '../../data/heroes';
import { POSITION_NAMES } from '../../data/roles';
import { goldText } from '../../sim/log';
import { seriesScore } from '../../sim/match';
import { teamOf } from '../../sim/ratings';
import { formatDate } from '../../systems/calendar';
import { seriesLabel } from '../../systems/matches';
import type { GameResult, LogLine, Series } from '../../state/types';
import { navigate, type ScreenCtx } from '../app';
import { button, card, empty, tabs, teamBadge } from '../components';
import { h } from '../h';
import { userSeries } from '../queries';

/** Games whose log has been played through once; they open fully revealed. */
const watched = new Set<string>();
const SPEEDS = { '1×': 900, '2×': 450, '4×': 200 } as const;
type Speed = keyof typeof SPEEDS;
let speed: Speed = '1×';

export function matchScreen({ state, params, onCleanup }: ScreenCtx): HTMLElement {
  const played = userSeries(state);
  const series: Series | undefined = params[0]
    ? state.series.find((s) => s.id === params[0])
    : played[played.length - 1];
  if (!series || !series.winner || !series.teamA || !series.teamB) {
    return card('Match', empty('No match played yet. Your first match is in the Cup qualifier.'));
  }
  const teamA = teamOf(state, series.teamA);
  const teamB = teamOf(state, series.teamB);
  const gameIndex = Math.min(Number(params[1] ?? 0) || 0, series.games.length - 1);
  const game = series.games[gameIndex] as GameResult;
  const [a, b] = seriesScore(series);

  const picker =
    played.length > 1
      ? h(
          'select',
          {
            class: 'btn',
            onchange: (e: Event) => navigate(`match/${(e.target as HTMLSelectElement).value}`),
          },
          [...played].reverse().map((s) => {
            const opp = teamOf(state, (s.teamA === state.userTeamId ? s.teamB : s.teamA) as string);
            return h(
              'option',
              { value: s.id, selected: s.id === series.id },
              `${formatDate(s.day)}: vs ${opp.tag} (${seriesLabel(state, s)})`,
            );
          }),
        )
      : null;

  const header = card(
    null,
    h(
      'div',
      { class: 'row', style: 'justify-content:space-between' },
      h(
        'div',
        { class: 'scoreline' },
        teamBadge(teamA, { full: true }),
        h('span', { class: 'score', 'data-testid': 'series-score' }, `${a} - ${b}`),
        teamBadge(teamB, { full: true }),
      ),
      picker,
    ),
    h('p', { class: 'muted' }, `${seriesLabel(state, series)} · ${formatDate(series.day)}`),
    series.games.length > 1
      ? tabs(
          series.games.map((g, i) => ({
            id: String(i),
            label: `Game ${i + 1}: ${teamOf(state, g.winner).tag} win`,
          })),
          String(gameIndex),
          (i) => navigate(`match/${series.id}/${i}`),
        )
      : null,
  );

  const draftCol = (teamId: string) =>
    h(
      'div',
      null,
      h('h3', null, teamBadge(teamOf(state, teamId), { full: true })),
      h(
        'table',
        { class: 'table' },
        h(
          'tbody',
          null,
          game.picks
            .filter((p) => p.teamId === teamId)
            .map((p) => {
              const pl = state.players.find((x) => x.id === p.playerId);
              return h(
                'tr',
                null,
                h('td', { class: 'muted' }, pl ? POSITION_NAMES[pl.position] : ''),
                h('td', null, h('strong', null, pl?.handle ?? '?')),
                h(
                  'td',
                  null,
                  hero(p.heroId).name,
                  p.offRole ? h('span', { class: 'pill' }, 'off-role') : null,
                ),
              );
            }),
        ),
      ),
    );

  const draft = card('Draft', h('div', { class: 'draft' }, draftCol(series.teamA), draftCol(series.teamB)));
  return h(
    'div',
    {
      style: `display:flex;flex-direction:column;gap:16px;--side-a:${teamA.colors.primary};--side-b:${teamB.colors.primary}`,
    },
    header,
    draft,
    logCard(series, gameIndex, game, teamA.tag, teamB.tag, onCleanup),
  );
}

function logCard(
  series: Series,
  gameIndex: number,
  game: GameResult,
  tagA: string,
  tagB: string,
  onCleanup: (fn: () => void) => void,
): HTMLElement {
  const lines: LogLine[] = game.log ?? [];
  const key = `${series.id}:${gameIndex}`;
  let shown = watched.has(key) ? lines.length : 0;
  let timer: number | undefined;

  const fillA = h('div', { class: 'advbar-a', style: { background: 'var(--side-a)' } });
  const fillB = h('div', { class: 'advbar-b', style: { background: 'var(--side-b)' } });
  const bar = h('div', { class: 'advbar' }, fillA, fillB, h('div', { class: 'advbar-mid' }));
  const goldLabel = h('span', { class: 'muted' }, 'Gold is even');
  const logEl = h('div', { class: 'log', 'data-testid': 'match-log' });
  const ctx = { tagA, tagB, picksA: [], picksB: [] };

  const draw = () => {
    logEl.replaceChildren(
      ...lines
        .slice(0, shown)
        .map((l) =>
          h(
            'div',
            { class: `log-line${l.side ? ` side-${l.side}` : ' summary'}` },
            h('span', { class: 'muted' }, `${String(l.minute).padStart(2, '0')}:00`),
            l.text,
          ),
        ),
    );
    logEl.scrollTop = logEl.scrollHeight;
    const adv = shown > 0 ? (lines[shown - 1] as LogLine).advantage : 0;
    const pct = Math.min(50, Math.abs(adv) * 50);
    fillA.style.width = adv > 0 ? `${pct}%` : '0';
    fillB.style.width = adv < 0 ? `${pct}%` : '0';
    goldLabel.textContent = goldText(adv, ctx);
    if (shown >= lines.length) {
      watched.add(key);
      stop();
    }
  };
  const stop = () => {
    if (timer !== undefined) window.clearInterval(timer);
    timer = undefined;
  };
  const start = () => {
    stop();
    if (shown >= lines.length) return;
    timer = window.setInterval(() => {
      shown++;
      draw();
    }, SPEEDS[speed]);
  };
  onCleanup(stop);

  const speedButtons = (Object.keys(SPEEDS) as Speed[]).map((s) =>
    button(
      s,
      () => {
        speed = s;
        speedButtons.forEach((b) => b.classList.toggle('primary', b.textContent === s));
        start();
      },
      { class: `btn${s === speed ? ' primary' : ''}` },
    ),
  );
  const controls = h(
    'div',
    { class: 'controls' },
    ...speedButtons,
    button(
      'Skip',
      () => {
        shown = lines.length;
        draw();
      },
      { 'data-testid': 'skip' },
    ),
    button('Replay', () => {
      shown = 0;
      draw();
      start();
    }),
  );

  draw();
  start();
  return card(
    `Game ${gameIndex + 1}: ${tagA} vs ${tagB}`,
    h(
      'div',
      { class: 'row', style: 'justify-content:space-between;margin-bottom:10px' },
      controls,
      goldLabel,
    ),
    bar,
    h('div', { style: 'height:12px' }),
    lines.length ? logEl : empty('No log was kept for this game.'),
  );
}
