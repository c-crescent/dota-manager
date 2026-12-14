import type { HeroId, Phase, Position, Tier } from '../state/types';

export type HeroRole =
  'Carry' | 'Support' | 'Nuker' | 'Disabler' | 'Initiator' | 'Escape' | 'Durable' | 'Pusher';
export type PrimaryAttribute = 'Strength' | 'Agility' | 'Intelligence' | 'Universal';

export interface Hero {
  id: HeroId;
  /** Placeholder real name, to be swapped for a fictional one before release. */
  name: string;
  attribute: PrimaryAttribute;
  /** Main position first, then flex. */
  positions: Position[];
  roles: HeroRole[];
  /** 1-5: how strong the hero is in each phase of a game. */
  phase: Record<Phase, number>;
  /** Starting meta tier; the live tier is in GameState.meta. */
  tier: Tier;
}

/** The 20 heroes of 0.1, from docs/reference/heroes (the "Modern picks"). */
export const HEROES: readonly Hero[] = [
  {
    id: 'batrider',
    name: 'Batrider',
    attribute: 'Universal',
    positions: [3, 2],
    roles: ['Initiator', 'Disabler', 'Escape'],
    phase: { laning: 5, mid: 4, late: 2 },
    tier: 'B',
  },
  {
    id: 'centaur-warrunner',
    name: 'Centaur Warrunner',
    attribute: 'Strength',
    positions: [2, 3],
    roles: ['Durable', 'Initiator', 'Disabler', 'Nuker', 'Escape'],
    phase: { laning: 2, mid: 4, late: 4 },
    tier: 'B',
  },
  {
    id: 'dark-willow',
    name: 'Dark Willow',
    attribute: 'Intelligence',
    positions: [4, 5],
    roles: ['Support', 'Nuker', 'Disabler', 'Escape'],
    phase: { laning: 4, mid: 4, late: 3 },
    tier: 'B',
  },
  {
    id: 'dawnbreaker',
    name: 'Dawnbreaker',
    attribute: 'Strength',
    positions: [1, 3],
    roles: ['Carry', 'Durable'],
    phase: { laning: 3, mid: 5, late: 4 },
    tier: 'B',
  },
  {
    id: 'faceless-void',
    name: 'Faceless Void',
    attribute: 'Agility',
    positions: [1, 3],
    roles: ['Carry', 'Initiator', 'Disabler', 'Escape', 'Durable'],
    phase: { laning: 2, mid: 4, late: 5 },
    tier: 'B',
  },
  {
    id: 'grimstroke',
    name: 'Grimstroke',
    attribute: 'Intelligence',
    positions: [5, 4],
    roles: ['Support', 'Nuker', 'Disabler', 'Escape'],
    phase: { laning: 5, mid: 4, late: 3 },
    tier: 'B',
  },
  {
    id: 'hoodwink',
    name: 'Hoodwink',
    attribute: 'Agility',
    positions: [4, 5],
    roles: ['Support', 'Nuker', 'Escape', 'Disabler'],
    phase: { laning: 4, mid: 4, late: 3 },
    tier: 'B',
  },
  {
    id: 'marci',
    name: 'Marci',
    attribute: 'Universal',
    positions: [4, 2],
    roles: ['Support', 'Carry', 'Initiator', 'Disabler', 'Escape'],
    phase: { laning: 4, mid: 2, late: 4 },
    tier: 'B',
  },
  {
    id: 'mars',
    name: 'Mars',
    attribute: 'Strength',
    positions: [3, 2],
    roles: ['Carry', 'Initiator', 'Disabler', 'Durable'],
    phase: { laning: 3, mid: 5, late: 3 },
    tier: 'B',
  },
  {
    id: 'monkey-king',
    name: 'Monkey King',
    attribute: 'Agility',
    positions: [1, 2],
    roles: ['Carry', 'Escape', 'Disabler', 'Initiator'],
    phase: { laning: 3, mid: 4, late: 4 },
    tier: 'B',
  },
  {
    id: 'morphling',
    name: 'Morphling',
    attribute: 'Agility',
    positions: [1, 2],
    roles: ['Carry', 'Escape', 'Durable', 'Nuker', 'Disabler'],
    phase: { laning: 3, mid: 1, late: 4 },
    tier: 'B',
  },
  {
    id: 'muerta',
    name: 'Muerta',
    attribute: 'Intelligence',
    positions: [1, 5],
    roles: ['Carry', 'Nuker', 'Disabler'],
    phase: { laning: 3, mid: 3, late: 4 },
    tier: 'B',
  },
  {
    id: 'pangolier',
    name: 'Pangolier',
    attribute: 'Universal',
    positions: [3, 2],
    roles: ['Carry', 'Nuker', 'Disabler', 'Durable', 'Escape', 'Initiator'],
    phase: { laning: 3, mid: 5, late: 4 },
    tier: 'B',
  },
  {
    id: 'primal-beast',
    name: 'Primal Beast',
    attribute: 'Strength',
    positions: [3, 2],
    roles: ['Initiator', 'Durable', 'Disabler'],
    phase: { laning: 4, mid: 4, late: 2 },
    tier: 'B',
  },
  {
    id: 'puck',
    name: 'Puck',
    attribute: 'Intelligence',
    positions: [2, 3],
    roles: ['Initiator', 'Disabler', 'Escape', 'Nuker'],
    phase: { laning: 5, mid: 4, late: 3 },
    tier: 'B',
  },
  {
    id: 'rubick',
    name: 'Rubick',
    attribute: 'Intelligence',
    positions: [4, 5],
    roles: ['Support', 'Disabler', 'Nuker'],
    phase: { laning: 3, mid: 4, late: 3 },
    tier: 'B',
  },
  {
    id: 'snapfire',
    name: 'Snapfire',
    attribute: 'Universal',
    positions: [4, 5],
    roles: ['Support', 'Nuker', 'Disabler', 'Escape'],
    phase: { laning: 4, mid: 5, late: 3 },
    tier: 'B',
  },
  {
    id: 'terrorblade',
    name: 'Terrorblade',
    attribute: 'Agility',
    positions: [1, 2],
    roles: ['Carry', 'Pusher', 'Nuker'],
    phase: { laning: 2, mid: 3, late: 5 },
    tier: 'B',
  },
  {
    id: 'tusk',
    name: 'Tusk',
    attribute: 'Strength',
    positions: [4, 5],
    roles: ['Initiator', 'Disabler', 'Nuker'],
    phase: { laning: 5, mid: 3, late: 2 },
    tier: 'B',
  },
  {
    id: 'void-spirit',
    name: 'Void Spirit',
    attribute: 'Universal',
    positions: [2, 4],
    roles: ['Carry', 'Escape', 'Nuker', 'Disabler'],
    phase: { laning: 3, mid: 5, late: 3 },
    tier: 'B',
  },
];

const byId = new Map(HEROES.map((h) => [h.id, h]));

export function hero(id: HeroId): Hero {
  const h = byId.get(id);
  if (!h) throw new Error(`Unknown hero ${id}`);
  return h;
}

export function heroesFor(position: Position): Hero[] {
  return HEROES.filter((h) => h.positions.includes(position));
}
