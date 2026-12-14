import { hero } from '../../data/heroes';
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS, POSITION_NAMES } from '../../data/roles';
import { roleRating, rosterOf } from '../../sim/ratings';
import { money } from '../../systems/finances';
import type { Player } from '../../state/types';
import type { ScreenCtx } from '../app';
import { card, statBar, table } from '../components';
import { h } from '../h';

export function rosterScreen({ state }: ScreenCtx): HTMLElement {
  const players = rosterOf(state, state.userTeamId);
  return h(
    'div',
    { style: 'display:flex;flex-direction:column;gap:16px' },
    card(
      'Starters',
      table<Player>(
        [
          { label: 'Pos', cell: (p) => `${p.position} ${POSITION_NAMES[p.position]}` },
          { label: 'Player', cell: (p) => h('strong', null, p.handle) },
          { label: 'Age', class: 'num', cell: (p) => p.age },
          { label: 'Role rating', cell: (p) => statBar(roleRating(p), 20, { label: 'Role rating' }) },
          ...ATTRIBUTE_KEYS.map((k) => ({
            label: ATTRIBUTE_LABELS[k],
            cell: (p: Player) => statBar(p.attrs[k], 20, { label: ATTRIBUTE_LABELS[k] }),
          })),
          { label: 'Fatigue', cell: (p) => statBar(p.fatigue, 100, { tone: 'bad-high', label: 'Fatigue' }) },
          { label: 'Morale', cell: (p) => statBar(p.morale, 100, { label: 'Morale' }) },
          { label: 'Salary', class: 'num', cell: (p) => `${money(p.salary)}/mo` },
        ],
        players,
      ),
      h(
        'p',
        { class: 'muted' },
        'Fatigue above 70 hurts performance. Training and matches build fatigue; Rest brings it down.',
      ),
    ),
    card(
      'Hero pools',
      table<Player>(
        [
          { label: 'Player', cell: (p) => h('strong', null, p.handle) },
          {
            label: 'Heroes (comfort)',
            cell: (p) =>
              h(
                'div',
                { class: 'hero-chips' },
                [...p.heroPool]
                  .sort((a, b) => b.comfort - a.comfort)
                  .map((ph) => h('span', { class: 'pill' }, `${hero(ph.heroId).name} ${ph.comfort}`)),
              ),
          },
        ],
        players,
      ),
    ),
  );
}
