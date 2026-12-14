import { describe, expect, it } from 'vitest';
import { loadGame, memoryStore } from '../state/save';
import { Store } from './store';

const opts = { teamName: 'Store', tag: 'STR', colors: { primary: '#123456', secondary: '#fff' }, seed: 's' };

describe('Store', () => {
  it('autosaves after every action and reloads the same state', () => {
    const storage = memoryStore();
    const store = new Store(storage);
    expect(store.state).toBeNull();
    store.dispatch({ type: 'newGame', opts });
    store.dispatch({ type: 'setActivity', activity: 'rest' });
    for (let i = 0; i < 10; i++) store.dispatch({ type: 'advanceDay' });
    expect(loadGame(storage)).toEqual(store.state);
    expect(new Store(storage).state).toEqual(store.state);
  });

  it('clears the save on quit', () => {
    const storage = memoryStore();
    const store = new Store(storage);
    store.dispatch({ type: 'newGame', opts });
    store.dispatch({ type: 'quit' });
    expect(store.state).toBeNull();
    expect(loadGame(storage)).toBeNull();
  });

  it('starts fresh, with an error to show, when the save is corrupt', () => {
    const storage = memoryStore();
    storage.setItem('dota-manager:save', '{nope');
    const store = new Store(storage);
    expect(store.state).toBeNull();
    expect(store.loadError).toBeTruthy();
  });
});
