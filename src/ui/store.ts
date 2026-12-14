import type { NewGameOptions } from '../gen/world';
import { clearSave, loadGame, memoryStore, saveGame, type KeyValueStore } from '../state/save';
import type { Activity, GameState } from '../state/types';
import { newGame } from '../systems/newGame';
import { tickDay } from '../systems/tick';

export type Action =
  | { type: 'newGame'; opts: NewGameOptions }
  | { type: 'setActivity'; activity: Activity }
  | { type: 'advanceDay' }
  | { type: 'quit' };

type Listener = (state: GameState | null, action: Action | null) => void;

function browserStore(): KeyValueStore {
  try {
    const k = '__dm_probe__';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return localStorage;
  } catch {
    return memoryStore();
  }
}

/** Holds the one GameState; every change goes through dispatch, which autosaves. */
export class Store {
  state: GameState | null;
  loadError: string | null = null;
  private listeners: Listener[] = [];
  private storage: KeyValueStore;

  constructor(storage: KeyValueStore = browserStore()) {
    this.storage = storage;
    try {
      this.state = loadGame(storage);
    } catch (e) {
      this.state = null;
      this.loadError = e instanceof Error ? e.message : String(e);
    }
  }

  subscribe(fn: Listener): void {
    this.listeners.push(fn);
  }

  dispatch(action: Action): void {
    switch (action.type) {
      case 'newGame':
        this.state = newGame(action.opts);
        break;
      case 'setActivity':
        if (!this.state) return;
        this.state = { ...this.state, plan: { activity: action.activity } };
        break;
      case 'advanceDay':
        if (!this.state) return;
        this.state = tickDay(this.state);
        break;
      case 'quit':
        this.state = null;
        clearSave(this.storage);
        break;
    }
    if (this.state) saveGame(this.state, this.storage);
    for (const fn of this.listeners) fn(this.state, action);
  }
}
