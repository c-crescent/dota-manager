import { describe, expect, it } from 'vitest';
import { Rng } from '../sim/rng';
import { deserialize, serialize } from '../state/save';
import type { Activity, GameState } from '../state/types';
import { newGame } from './newGame';
import { tickDay } from './tick';

const opts = {
  teamName: 'Headless',
  tag: 'HDL',
  colors: { primary: '#0af', secondary: '#fff' },
  seed: 'playthrough',
};
const ACTS: Activity[] = ['train', 'scrim', 'rest'];

/** Plays `days` days, picking each day's activity from a separate seeded "user" generator. */
function play(state: GameState, days: number, choices: Rng, onDay?: (s: GameState) => GameState): GameState {
  let s = state;
  for (let i = 0; i < days; i++) {
    s = structuredClone(s);
    s.plan.activity = choices.pick(ACTS);
    s = tickDay(s);
    if (onDay) s = onDay(s);
  }
  return s;
}

describe('headless playthrough', () => {
  it('plays 30 days with one full Cup and one finance settlement', () => {
    const s = play(newGame(opts), 30, new Rng(1));
    expect(s.day).toBe(31);
    const cup = s.tournaments.find((t) => t.month === 1);
    expect(cup?.finished).toBe(true);
    expect(cup?.placements).toHaveLength(4);
    expect(s.ledger.filter((e) => e.label.startsWith('Player salaries'))).toHaveLength(1);
    expect(s.inbox.some((m) => m.kind === 'finance')).toBe(true);
    for (const p of s.players) {
      expect(p.fatigue).toBeGreaterThanOrEqual(0);
      expect(p.fatigue).toBeLessThanOrEqual(100);
      expect(p.morale).toBeGreaterThanOrEqual(0);
      expect(p.morale).toBeLessThanOrEqual(100);
      for (const v of Object.values(p.attrs)) expect(v >= 1 && v <= 20).toBe(true);
    }
  });

  it('plays 90 days across 3 Cups without errors', () => {
    const s = play(newGame({ ...opts, seed: 'long' }), 90, new Rng(2));
    expect(s.tournaments.filter((t) => t.finished)).toHaveLength(3);
  });

  it('replays exactly from the same seed and the same choices', () => {
    const a = play(newGame(opts), 30, new Rng(5));
    const b = play(newGame(opts), 30, new Rng(5));
    expect(a).toEqual(b);
    const c = play(newGame({ ...opts, seed: 'different' }), 30, new Rng(5));
    expect(c).not.toEqual(a);
  });

  it('continues identically after a save and reload mid-month', () => {
    const uninterrupted = play(newGame(opts), 30, new Rng(9));
    const choices = new Rng(9);
    const half = play(newGame(opts), 15, choices);
    const reloaded = deserialize(serialize(half));
    expect(reloaded).toEqual(half);
    const resumed = play(reloaded, 15, choices);
    expect(resumed).toEqual(uninterrupted);
  });

  it('survives a save and reload every single day', () => {
    const plain = play(newGame(opts), 30, new Rng(11));
    const viaSaves = play(newGame(opts), 30, new Rng(11), (s) => deserialize(serialize(s)));
    expect(viaSaves).toEqual(plain);
  });

  it('keeps the save small', () => {
    const s = play(newGame(opts), 30, new Rng(1));
    const bytes = new TextEncoder().encode(serialize(s)).length;
    expect(bytes).toBeLessThan(1_000_000);
  });

  it('never changes the state passed into tickDay', () => {
    const s = newGame(opts);
    const copy = structuredClone(s);
    tickDay(s);
    expect(s).toEqual(copy);
  });
});
