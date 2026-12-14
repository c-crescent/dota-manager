import { describe, expect, it } from 'vitest';
import { hero } from '../data/heroes';
import { teamRating } from '../sim/ratings';
import { generateWorld } from './world';

const opts = {
  teamName: 'Test Five',
  tag: 'TST',
  colors: { primary: '#ff0000', secondary: '#ffffff' },
  seed: 'abc',
};

describe('generateWorld', () => {
  it('makes 9 teams and 45 players', () => {
    const s = generateWorld(opts);
    expect(s.teams).toHaveLength(9);
    expect(s.players).toHaveLength(45);
    expect(s.teams.filter((t) => t.isUser)).toHaveLength(1);
    expect(new Set(s.players.map((p) => p.handle)).size).toBe(45);
  });

  it('gives every player 4-6 pool heroes that can play their position', () => {
    const s = generateWorld(opts);
    for (const p of s.players) {
      expect(p.heroPool.length).toBeGreaterThanOrEqual(4);
      expect(p.heroPool.length).toBeLessThanOrEqual(6);
      for (const h of p.heroPool) expect(hero(h.heroId).positions).toContain(p.position);
    }
  });

  it('keeps attributes in 1-20', () => {
    const s = generateWorld(opts);
    for (const p of s.players) for (const v of Object.values(p.attrs)) expect(v >= 1 && v <= 20).toBe(true);
  });

  it('puts the user team mid-table', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e']) {
      const s = generateWorld({ ...opts, seed });
      const ranked = [...s.teams].sort((a, b) => teamRating(s, b.id) - teamRating(s, a.id));
      const place = ranked.findIndex((t) => t.isUser) + 1;
      expect(place).toBeGreaterThanOrEqual(3);
      expect(place).toBeLessThanOrEqual(7);
    }
  });

  it('is deterministic', () => {
    expect(generateWorld(opts)).toEqual(generateWorld(opts));
    expect(generateWorld(opts)).not.toEqual(generateWorld({ ...opts, seed: 'other' }));
  });
});
