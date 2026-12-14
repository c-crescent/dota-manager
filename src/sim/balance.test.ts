import { describe, expect, it } from 'vitest';
import { hero } from '../data/heroes';
import { playGame } from './match';
import { Rng } from './rng';
import { duelState } from './testing';

function winRate(levelA: number, levelB: number, games: number, seed = 1): number {
  const { state, a, b } = duelState(levelA, levelB);
  const rng = new Rng(seed);
  let wins = 0;
  for (let i = 0; i < games; i++) {
    // Alternate sides so first pick doesn't skew the result.
    const g = i % 2 === 0 ? playGame(state, rng, a, b, false) : playGame(state, rng, b, a, false);
    if (g.winner === a) wins++;
  }
  return wins / games;
}

describe('match balance', () => {
  it('equal teams win about half the time', () => {
    const r = winRate(10, 10, 1000);
    expect(r).toBeGreaterThan(0.45);
    expect(r).toBeLessThan(0.55);
  });

  it('a team about 15% stronger wins 70-85%', () => {
    const r = winRate(11.5, 10, 1000);
    expect(r).toBeGreaterThan(0.7);
    expect(r).toBeLessThan(0.85);
  });

  it('a team about 30% stronger wins over 90%', () => {
    expect(winRate(13, 10, 1000)).toBeGreaterThan(0.9);
  });

  it('a tired team loses more often', () => {
    const { state, a, b } = duelState(10, 10);
    for (const p of state.players) if (p.teamId === a) p.fatigue = 95;
    const rng = new Rng(3);
    let wins = 0;
    for (let i = 0; i < 1000; i++) if (playGame(state, rng, a, b, false).winner === a) wins++;
    expect(wins / 1000).toBeLessThan(0.35);
  });
});

describe('match validity', () => {
  it('100 random games never throw and always draft 10 distinct legal heroes', () => {
    for (let i = 0; i < 100; i++) {
      const { state, a, b } = duelState(5 + (i % 10), 5 + ((i * 7) % 10), `v${i}`);
      const g = playGame(state, new Rng(i), a, b, true);
      expect(g.picks).toHaveLength(10);
      expect(new Set(g.picks.map((p) => p.heroId)).size).toBe(10);
      for (const pick of g.picks) {
        const player = state.players.find((p) => p.id === pick.playerId);
        expect(player).toBeDefined();
        if (!pick.offRole) expect(hero(pick.heroId).positions).toContain(player?.position);
      }
      expect(new Set(g.picks.map((p) => p.playerId)).size).toBe(10);
      const moments = (g.log ?? []).filter((l) => l.side !== null).length - 1; // minus the closing line
      expect(moments).toBeGreaterThanOrEqual(6);
      expect(moments).toBeLessThanOrEqual(12);
      expect([a, b]).toContain(g.winner);
    }
  });

  it('almost never needs an off-role pick', () => {
    let off = 0;
    for (let i = 0; i < 500; i++) {
      const { state, a, b } = duelState(10, 10, `o${i}`);
      off += playGame(state, new Rng(i), a, b, false).picks.filter((p) => p.offRole).length;
    }
    expect(off).toBeLessThan(5);
  });

  it('is deterministic', () => {
    const { state, a, b } = duelState(10, 11);
    expect(playGame(state, new Rng(9), a, b, true)).toEqual(playGame(state, new Rng(9), a, b, true));
  });
});
