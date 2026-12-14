import { describe, expect, it } from 'vitest';
import { CURRENT_VERSION, deserialize, loadGame, memoryStore, saveGame, serialize } from './save';
import type { GameState } from './types';

function tinyState(): GameState {
  return {
    version: CURRENT_VERSION,
    seed: 1,
    rng: 1,
    day: 1,
    nextId: 1,
    userTeamId: 't1',
    teams: [],
    players: [],
    meta: {},
    tournaments: [],
    series: [],
    inbox: [],
    ledger: [],
    balance: 30_000,
    plan: { activity: 'train' },
    lastUserSeries: [],
  };
}

describe('saves', () => {
  it('round-trips through JSON', () => {
    const s = tinyState();
    expect(deserialize(serialize(s))).toEqual(s);
  });

  it('round-trips through a store', () => {
    const store = memoryStore();
    expect(loadGame(store)).toBeNull();
    const s = tinyState();
    saveGame(s, store);
    expect(loadGame(store)).toEqual(s);
  });

  it('rejects saves from a newer version', () => {
    const json = JSON.stringify({ version: CURRENT_VERSION + 1, state: tinyState() });
    expect(() => deserialize(json)).toThrow(/newer/);
  });

  it('rejects junk', () => {
    expect(() => deserialize('{"a":1}')).toThrow();
  });
});
