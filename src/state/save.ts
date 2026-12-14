import type { GameState } from './types';

export const SAVE_KEY = 'dota-manager:save';
export const CURRENT_VERSION = 1;

/** Each entry upgrades a save from version `from` to `from + 1`. */
export interface Migration {
  from: number;
  migrate: (state: Record<string, unknown>) => Record<string, unknown>;
}
export const migrations: Migration[] = [];

export interface SaveFile {
  version: number;
  state: GameState;
}

/** The bits of the Web Storage API saves need, so tests can pass a fake. */
export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function serialize(state: GameState): string {
  const file: SaveFile = { version: state.version, state };
  return JSON.stringify(file);
}

export function deserialize(json: string): GameState {
  const file = JSON.parse(json) as { version?: number; state?: Record<string, unknown> };
  if (!file || typeof file.version !== 'number' || !file.state) throw new Error('Not a Dota Manager save');
  let version = file.version;
  let state = file.state;
  if (version > CURRENT_VERSION) throw new Error(`Save version ${version} is newer than this game`);
  while (version < CURRENT_VERSION) {
    const m = migrations.find((x) => x.from === version);
    if (!m) throw new Error(`No migration from save version ${version}`);
    state = m.migrate(state);
    version++;
  }
  return { ...(state as unknown as GameState), version };
}

export function saveGame(state: GameState, store: KeyValueStore): void {
  store.setItem(SAVE_KEY, serialize(state));
}

export function loadGame(store: KeyValueStore): GameState | null {
  const json = store.getItem(SAVE_KEY);
  if (!json) return null;
  return deserialize(json);
}

export function clearSave(store: KeyValueStore): void {
  store.removeItem(SAVE_KEY);
}

/** An in-memory store for tests and for when localStorage is unavailable. */
export function memoryStore(): KeyValueStore {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
}
