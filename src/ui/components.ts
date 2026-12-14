import type { Team } from '../state/types';
import { h, type Props } from './h';

export function card(title: string | Node | null, ...body: (Node | string | null)[]): HTMLElement {
  return h('section', { class: 'card' }, title ? h('h2', { class: 'card-title' }, title) : null, ...body);
}

export function button(label: string, onclick: () => void, props: Props = {}): HTMLButtonElement {
  return h('button', { class: 'btn', ...props, onclick }, label);
}

export interface Column<T> {
  label: string;
  cell: (row: T) => Node | string | number;
  class?: string;
}

export function table<T>(columns: Column<T>[], rows: T[], rowClass?: (row: T) => string): HTMLTableElement {
  return h(
    'table',
    { class: 'table' },
    h(
      'thead',
      null,
      h(
        'tr',
        null,
        columns.map((c) => h('th', { class: c.class }, c.label)),
      ),
    ),
    h(
      'tbody',
      null,
      rows.map((r) =>
        h(
          'tr',
          { class: rowClass?.(r) },
          columns.map((c) => h('td', { class: c.class }, c.cell(r))),
        ),
      ),
    ),
  );
}

/** A horizontal bar for a value out of `max` (1-20 attributes, 0-100 meters). */
export function statBar(
  value: number,
  max: number,
  opts: { tone?: 'good-high' | 'bad-high'; label?: string } = {},
) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const tone = opts.tone ?? 'good-high';
  const level = tone === 'good-high' ? pct : 100 - pct;
  const color = level >= 66 ? 'var(--good)' : level >= 33 ? 'var(--warn)' : 'var(--bad)';
  return h(
    'span',
    {
      class: 'statbar',
      title: opts.label ? `${opts.label}: ${Math.round(value)}` : String(Math.round(value)),
    },
    h(
      'span',
      { class: 'statbar-track' },
      h('span', { class: 'statbar-fill', style: { width: `${pct}%`, background: color } }),
    ),
    h('span', { class: 'statbar-value' }, String(Math.round(value))),
  );
}

export function teamBadge(team: Team, opts: { full?: boolean } = {}): HTMLElement {
  return h(
    'span',
    { class: `team-badge${team.isUser ? ' is-user' : ''}`, title: team.name },
    h('span', { class: 'team-dot', style: { background: team.colors.primary } }),
    opts.full ? team.name : team.tag,
  );
}

export function tabs<T extends string>(
  items: { id: T; label: string }[],
  active: T,
  onSelect: (id: T) => void,
) {
  return h(
    'div',
    { class: 'tabs', role: 'tablist' },
    items.map((i) =>
      h(
        'button',
        { class: `tab${i.id === active ? ' active' : ''}`, role: 'tab', onclick: () => onSelect(i.id) },
        i.label,
      ),
    ),
  );
}

export function empty(text: string): HTMLElement {
  return h('p', { class: 'muted' }, text);
}
