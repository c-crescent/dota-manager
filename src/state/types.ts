export type TeamId = string;
export type PlayerId = string;
export type HeroId = string;
export type TournamentId = string;
export type SeriesId = string;

export type Position = 1 | 2 | 3 | 4 | 5;
export const POSITIONS: readonly Position[] = [1, 2, 3, 4, 5];
export type Tier = 'S' | 'A' | 'B' | 'C' | 'D';
export type Activity = 'train' | 'scrim' | 'rest';
export type Phase = 'laning' | 'mid' | 'late';
export const PHASES: readonly Phase[] = ['laning', 'mid', 'late'];

export interface Attributes {
  mechanics: number;
  gameSense: number;
  laning: number;
  farming: number;
  teamfight: number;
  support: number;
}
export type AttributeKey = keyof Attributes;

export interface PoolHero {
  heroId: HeroId;
  comfort: number;
}

export interface Player {
  id: PlayerId;
  handle: string;
  age: number;
  teamId: TeamId;
  position: Position;
  attrs: Attributes;
  /** Fractional training gains; each whole point becomes +1 on an attribute. */
  devProgress: number;
  fatigue: number;
  morale: number;
  heroPool: PoolHero[];
  /** Per month. */
  salary: number;
}

export interface Team {
  id: TeamId;
  name: string;
  tag: string;
  colors: { primary: string; secondary: string };
  /** 5 starters; index = position - 1. */
  playerIds: PlayerId[];
  isUser: boolean;
}

export interface Pick {
  teamId: TeamId;
  playerId: PlayerId;
  heroId: HeroId;
  /** True when no legal hero was left for the player's position. */
  offRole: boolean;
}

export interface LogLine {
  minute: number;
  text: string;
  /** Running advantage after this line; positive favours team A. */
  advantage: number;
  /** Which team the moment went to, if any. */
  side: 'A' | 'B' | null;
}

export interface GameResult {
  teamA: TeamId;
  teamB: TeamId;
  winner: TeamId;
  picks: Pick[];
  phases: { name: Phase; strengthA: number; strengthB: number; advantage: number }[];
  /** Kept only for games the user's team plays, to bound save size. */
  log?: LogLine[];
}

export type StageKind = 'qualifier' | 'main';

export interface Series {
  id: SeriesId;
  tournamentId: TournamentId;
  stage: StageKind;
  round: number;
  day: number;
  teamA: TeamId | null;
  teamB: TeamId | null;
  /** The series whose winners fill teamA / teamB. */
  feedA: SeriesId | null;
  feedB: SeriesId | null;
  bestOf: 1 | 3;
  games: GameResult[];
  winner: TeamId | null;
}

/** A bracket slot: a team that is already through, or the winner of a series. */
export type BracketEntry = { team: TeamId } | { series: SeriesId } | null;

export interface Stage {
  kind: StageKind;
  bestOf: 1 | 3;
  teams: TeamId[];
  seriesIds: SeriesId[];
  /** Who leaves this stage, in bracket order. */
  outputs: BracketEntry[];
}

export interface Placement {
  teamId: TeamId;
  /** 1, 2 or 3 (3rd-4th shared). */
  place: number;
  prize: number;
}

export interface Tournament {
  id: TournamentId;
  name: string;
  month: number;
  invited: TeamId[];
  qualifier: Stage;
  main: Stage | null;
  placements: Placement[];
  finished: boolean;
}

export type MessageKind = 'info' | 'match' | 'finance' | 'tournament';

export interface Message {
  id: string;
  day: number;
  kind: MessageKind;
  title: string;
  body: string;
}

export interface LedgerEntry {
  day: number;
  label: string;
  amount: number;
}

export interface GameState {
  version: number;
  seed: number;
  /** Generator state, advanced by every roll. */
  rng: number;
  /** 1-based game day. 30-day months. */
  day: number;
  /** Counter for deterministic ids. */
  nextId: number;
  userTeamId: TeamId;
  teams: Team[];
  players: Player[];
  meta: Record<HeroId, Tier>;
  tournaments: Tournament[];
  series: Series[];
  inbox: Message[];
  ledger: LedgerEntry[];
  balance: number;
  plan: { activity: Activity };
  /** Series the user's team played on the last ticked day, for the Match screen. */
  lastUserSeries: SeriesId[];
}
