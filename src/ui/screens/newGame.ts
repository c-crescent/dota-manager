import { REGION_NAME } from '../../data/names';
import { h } from '../h';
import type { Store } from '../store';

/** Shown when there is no save. */
export function newGameScreen(store: Store): HTMLElement {
  const name = h('input', { type: 'text', id: 'ng-name', value: 'Ember Owls', maxlength: '28' });
  const tag = h('input', { type: 'text', id: 'ng-tag', value: 'OWL', maxlength: '4' });
  const primary = h('input', { type: 'color', id: 'ng-primary', value: '#ff7a45' });
  const secondary = h('input', { type: 'color', id: 'ng-secondary', value: '#ffe1d2' });
  const seed = h('input', { type: 'text', id: 'ng-seed', placeholder: 'Random' });

  const start = (e: Event) => {
    e.preventDefault();
    store.dispatch({
      type: 'newGame',
      opts: {
        teamName: name.value,
        tag: tag.value,
        colors: { primary: primary.value, secondary: secondary.value },
        seed: seed.value.trim() || String(Math.floor(Math.random() * 1e9)),
      },
    });
  };

  return h(
    'form',
    { class: 'newgame card', onsubmit: start },
    h('h1', null, 'Dota Manager'),
    h(
      'p',
      { class: 'muted' },
      `Take over an unknown Tier 3 team in ${REGION_NAME}. Train, play the monthly Cup and keep the books balanced.`,
    ),
    store.loadError ? h('p', { class: 'bad' }, `Your old save couldn't be loaded: ${store.loadError}`) : null,
    h('div', { class: 'field' }, h('label', { for: 'ng-name' }, 'Team name'), name),
    h('div', { class: 'field' }, h('label', { for: 'ng-tag' }, 'Tag (up to 4 letters)'), tag),
    h(
      'div',
      { class: 'row' },
      h('div', { class: 'field' }, h('label', { for: 'ng-primary' }, 'Primary color'), primary),
      h('div', { class: 'field' }, h('label', { for: 'ng-secondary' }, 'Secondary color'), secondary),
    ),
    h(
      'div',
      { class: 'field' },
      h('label', { for: 'ng-seed' }, 'Seed (optional: the same seed makes the same world)'),
      seed,
    ),
    h('button', { class: 'btn primary', type: 'submit', 'data-testid': 'start' }, 'Start career'),
  );
}
