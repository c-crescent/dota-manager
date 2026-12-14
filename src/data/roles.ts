import type { AttributeKey, Position } from '../state/types';

export const ATTRIBUTE_KEYS: readonly AttributeKey[] = [
  'mechanics',
  'gameSense',
  'laning',
  'farming',
  'teamfight',
  'support',
];

export const ATTRIBUTE_LABELS: Record<AttributeKey, string> = {
  mechanics: 'Mechanics',
  gameSense: 'Game Sense',
  laning: 'Laning',
  farming: 'Farming',
  teamfight: 'Teamfight',
  support: 'Support',
};

export const POSITION_NAMES: Record<Position, string> = {
  1: 'Carry',
  2: 'Mid',
  3: 'Offlane',
  4: 'Soft support',
  5: 'Hard support',
};

/** Role rating = Σ attribute × weight for the player's position. Each row sums to 1. */
export const ROLE_WEIGHTS: Record<Position, Record<AttributeKey, number>> = {
  1: { mechanics: 0.25, gameSense: 0.15, laning: 0.15, farming: 0.3, teamfight: 0.15, support: 0 },
  2: { mechanics: 0.3, gameSense: 0.2, laning: 0.25, farming: 0.15, teamfight: 0.1, support: 0 },
  3: { mechanics: 0.15, gameSense: 0.2, laning: 0.2, farming: 0.1, teamfight: 0.3, support: 0.05 },
  4: { mechanics: 0.15, gameSense: 0.25, laning: 0.1, farming: 0, teamfight: 0.25, support: 0.25 },
  5: { mechanics: 0.1, gameSense: 0.25, laning: 0.1, farming: 0, teamfight: 0.15, support: 0.4 },
};
