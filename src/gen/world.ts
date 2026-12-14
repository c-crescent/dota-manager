import { heroesFor } from '../data/heroes';
import { HEROES } from '../data/heroes';
import { HANDLES, TEAM_NAMES } from '../data/names';
import { ATTRIBUTE_KEYS, ROLE_WEIGHTS } from '../data/roles';
import { Rng, hashSeed } from '../sim/rng';
import { roleRating } from '../sim/ratings';
import { newId } from '../state/ids';
import { CURRENT_VERSION } from '../state/save';
import type { Attributes, GameState, Player, Position, Team, Tier } from '../state/types';
import { POSITIONS } from '../state/types';

export interface NewGameOptions {
  teamName: string;
  tag: string;
  colors: { primary: string; secondary: string };
  /** Any text or number; the same seed makes the same world. */
  seed: string | number;
}

export const START_BALANCE = 30_000;
/** Average attribute level of each AI team, strongest first. */
export const AI_TEAM_LEVELS = [14, 13, 12, 11, 10, 9, 8, 7];
/** Puts the user's team around 4th-6th of 9. */
export const USER_TEAM_LEVEL = 10.5;

export function salaryFor(p: Player): number {
  return Math.round((400 + roleRating(p) * 60) / 50) * 50;
}

function clampAttr(x: number): number {
  return Math.max(1, Math.min(20, Math.round(x)));
}

function rollAttributes(rng: Rng, level: number, position: Position): Attributes {
  const w = ROLE_WEIGHTS[position];
  const attrs = {} as Attributes;
  for (const k of ATTRIBUTE_KEYS) {
    const bias = w[k] >= 0.25 ? 1.5 : w[k] === 0 ? -2 : 0;
    attrs[k] = clampAttr(rng.normal(level + bias, 1.5));
  }
  return attrs;
}

function makePlayer(
  state: GameState,
  rng: Rng,
  teamId: string,
  position: Position,
  level: number,
  handle: string,
): Player {
  const pool = rng.shuffle(heroesFor(position));
  const size = Math.min(pool.length, rng.int(4, 6));
  const p: Player = {
    id: newId(state, 'p'),
    handle,
    age: rng.int(17, 28),
    teamId,
    position,
    attrs: rollAttributes(rng, level, position),
    devProgress: 0,
    fatigue: rng.int(10, 30),
    morale: rng.int(55, 75),
    heroPool: pool.slice(0, size).map((h) => ({ heroId: h.id, comfort: rng.int(40, 100) })),
    salary: 0,
  };
  p.salary = salaryFor(p);
  return p;
}

function makeTeam(
  state: GameState,
  rng: Rng,
  info: { name: string; tag: string; colors: Team['colors'] },
  level: number,
  isUser: boolean,
  handles: string[],
): void {
  const team: Team = { id: newId(state, 't'), ...info, playerIds: [], isUser };
  state.teams.push(team);
  for (const pos of POSITIONS) {
    const handle = handles.pop();
    if (!handle) throw new Error('Ran out of handles');
    const p = makePlayer(state, rng, team.id, pos, level, handle);
    state.players.push(p);
    team.playerIds.push(p.id);
  }
}

/** Makes the region, its 9 teams and their 45 players. Tournaments are scheduled separately. */
export function generateWorld(opts: NewGameOptions): GameState {
  const seed = hashSeed(opts.seed);
  const state: GameState = {
    version: CURRENT_VERSION,
    seed,
    rng: seed,
    day: 1,
    nextId: 1,
    userTeamId: '',
    teams: [],
    players: [],
    meta: Object.fromEntries(HEROES.map((h) => [h.id, h.tier])) as Record<string, Tier>,
    tournaments: [],
    series: [],
    inbox: [],
    ledger: [],
    balance: START_BALANCE,
    plan: { activity: 'train' },
    lastUserSeries: [],
  };
  const rng = new Rng(seed);
  const handles = rng.shuffle(HANDLES);
  const names = rng.shuffle(TEAM_NAMES);

  makeTeam(
    state,
    rng,
    {
      name: opts.teamName.trim() || 'My Team',
      tag: opts.tag.trim().toUpperCase().slice(0, 4) || 'YOU',
      colors: opts.colors,
    },
    USER_TEAM_LEVEL,
    true,
    handles,
  );
  state.userTeamId = (state.teams[0] as Team).id;

  AI_TEAM_LEVELS.forEach((level, i) => {
    const n = names[i];
    if (!n) throw new Error('Ran out of team names');
    makeTeam(
      state,
      rng,
      { name: n.name, tag: n.tag, colors: { primary: n.primary, secondary: n.secondary } },
      level,
      false,
      handles,
    );
  });

  state.rng = rng.state;
  return state;
}
