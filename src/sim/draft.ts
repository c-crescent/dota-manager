import { HEROES } from '../data/heroes';
import type { GameState, HeroId, Pick, Player, Tier } from '../state/types';
import type { Rng } from './rng';

export const PICK_ORDER: readonly ('A' | 'B')[] = ['A', 'B', 'B', 'A', 'A', 'B', 'B', 'A', 'A', 'B'];
export const TIER_VALUE: Record<Tier, number> = { S: 5, A: 4, B: 3, C: 2, D: 1 };

export function comfortOf(p: Player, heroId: HeroId): number {
  return p.heroPool.find((h) => h.heroId === heroId)?.comfort ?? 0;
}

/**
 * 0.1 auto-draft: no bans; on each pick the team takes the best (unfilled player, available hero)
 * pair by meta tier and comfort, with a little noise. If no legal hero is left for any unfilled
 * player, the first one gets any free hero, marked off-role.
 */
export function runDraft(state: GameState, rng: Rng, rosterA: Player[], rosterB: Player[]): Pick[] {
  const taken = new Set<HeroId>();
  const open = { A: [...rosterA], B: [...rosterB] };
  const picks: Pick[] = [];

  for (const side of PICK_ORDER) {
    const roster = open[side];
    let best: { player: Player; heroId: HeroId; score: number } | null = null;
    for (const player of roster) {
      for (const h of HEROES) {
        if (taken.has(h.id) || !h.positions.includes(player.position)) continue;
        const score =
          TIER_VALUE[state.meta[h.id] ?? h.tier] * 10 + comfortOf(player, h.id) * 0.2 + rng.normal(0, 2);
        if (!best || score > best.score) best = { player, heroId: h.id, score };
      }
    }
    let offRole = false;
    if (!best) {
      const player = roster[0];
      const free = HEROES.find((h) => !taken.has(h.id));
      if (!player || !free) throw new Error('Draft ran out of players or heroes');
      best = { player, heroId: free.id, score: 0 };
      offRole = true;
    }
    taken.add(best.heroId);
    open[side] = roster.filter((p) => p !== best.player);
    picks.push({ teamId: best.player.teamId, playerId: best.player.id, heroId: best.heroId, offRole });
  }
  return picks;
}
