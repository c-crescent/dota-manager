import { CUP } from '../data/tournament';
import { teamOf, teamRating } from '../sim/ratings';
import { newId } from '../state/ids';
import type { BracketEntry, GameState, Series, Stage, StageKind, TeamId, Tournament } from '../state/types';
import { dayIn, formatDate } from './calendar';
import { postMessage } from './inbox';

/** Standard bracket order for a power-of-two size, e.g. 8 → [1, 8, 4, 5, 2, 7, 3, 6]. */
export function seedOrder(size: number): number[] {
  if (size === 1) return [1];
  const prev = seedOrder(size / 2);
  return prev.flatMap((s) => [s, size + 1 - s]);
}

export function roundName(kind: StageKind, round: number, rounds: number): string {
  if (kind === 'qualifier') return `qualifier round ${round}`;
  const fromEnd = rounds - round;
  return fromEnd === 0 ? 'grand final' : fromEnd === 1 ? 'semifinal' : 'quarterfinal';
}

/**
 * Builds a single-elimination stage. `teams` are seeded strongest first; top seeds get byes.
 * Rounds are played until `slotsOut` entries remain.
 */
export function buildSingleElim(
  state: GameState,
  tournamentId: string,
  kind: StageKind,
  teams: TeamId[],
  slotsOut: number,
  bestOf: 1 | 3,
  days: number[],
): Stage {
  let size = 1;
  while (size < teams.length) size *= 2;
  const rounds = Math.round(Math.log2(size / slotsOut));
  if (rounds < 1 || days.length < rounds) throw new Error('Bad bracket: not enough days or slots');

  let current: BracketEntry[] = seedOrder(size).map((seed) => {
    const t = teams[seed - 1];
    return t ? { team: t } : null;
  });
  const seriesIds: string[] = [];

  for (let r = 0; r < rounds; r++) {
    const next: BracketEntry[] = [];
    for (let i = 0; i < current.length; i += 2) {
      const a = current[i] ?? null;
      const b = current[i + 1] ?? null;
      if (!a || !b) {
        next.push(a ?? b);
        continue;
      }
      const s: Series = {
        id: newId(state, 's'),
        tournamentId,
        stage: kind,
        round: r + 1,
        day: days[r] as number,
        teamA: 'team' in a ? a.team : null,
        teamB: 'team' in b ? b.team : null,
        feedA: 'series' in a ? a.series : null,
        feedB: 'series' in b ? b.series : null,
        bestOf,
        games: [],
        winner: null,
      };
      state.series.push(s);
      seriesIds.push(s.id);
      next.push({ series: s.id });
    }
    current = next;
  }
  return { kind, bestOf, teams, seriesIds, outputs: current };
}

export function seriesById(state: GameState, id: string): Series {
  const s = state.series.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown series ${id}`);
  return s;
}

export function stageRounds(state: GameState, stage: Stage): number {
  return Math.max(0, ...stage.seriesIds.map((id) => seriesById(state, id).round));
}

function entryTeam(state: GameState, e: BracketEntry): TeamId | null {
  if (!e) return null;
  return 'team' in e ? e.team : seriesById(state, e.series).winner;
}

function stageDone(state: GameState, stage: Stage): boolean {
  return stage.seriesIds.every((id) => seriesById(state, id).winner !== null);
}

function byRating(state: GameState, teams: TeamId[]): TeamId[] {
  return [...teams].sort((a, b) => teamRating(state, b) - teamRating(state, a));
}

/** Schedules a month's Northreach Cup: invites and the open qualifier. */
export function scheduleCup(state: GameState, month: number): Tournament {
  const id = newId(state, 'c');
  const ai = byRating(
    state,
    state.teams.filter((t) => !t.isUser).map((t) => t.id),
  );
  const invited = ai.slice(0, CUP.invites);
  const open = byRating(
    state,
    state.teams.map((t) => t.id).filter((t) => !invited.includes(t)),
  );
  const t: Tournament = {
    id,
    name: `${CUP.name} #${month}`,
    month,
    invited,
    qualifier: buildSingleElim(
      state,
      id,
      'qualifier',
      open,
      CUP.qualifier.slotsOut,
      CUP.qualifier.bestOf,
      CUP.qualifier.days.map((d) => dayIn(month, d)),
    ),
    main: null,
    placements: [],
    finished: false,
  };
  state.tournaments.push(t);

  const inQualifier = open.includes(state.userTeamId);
  postMessage(
    state,
    'tournament',
    `${t.name} announced`,
    `${invited.map((x) => teamOf(state, x).name).join(' and ')} are invited. ` +
      (inQualifier
        ? `You're in the open qualifier on ${formatDate(dayIn(month, CUP.qualifier.days[0] as number))}: ` +
          `best-of-1 single elimination, and the top ${CUP.qualifier.slotsOut} reach the main event.`
        : `You're invited straight to the main event.`) +
      ` Main event: ${formatDate(dayIn(month, CUP.main.days[0] as number))}. Prize pool $${(
        CUP.prizes[1]! +
        CUP.prizes[2]! +
        2 * CUP.prizes[3]!
      ).toLocaleString('en-US')}.`,
  );
  return t;
}

/** Fills series whose teams come from series that have now finished. */
export function resolveFeeds(state: GameState): void {
  for (const s of state.series) {
    if (s.teamA === null && s.feedA) s.teamA = seriesById(state, s.feedA).winner;
    if (s.teamB === null && s.feedB) s.teamB = seriesById(state, s.feedB).winner;
  }
}

/** Tick stage: moves brackets on, seeds the main event, places teams and pays prizes. */
export function tournamentsStage(state: GameState): void {
  resolveFeeds(state);
  for (const t of state.tournaments) {
    if (t.finished) continue;

    if (!t.main && stageDone(state, t.qualifier)) {
      const qualified = t.qualifier.outputs.map((e) => entryTeam(state, e)).filter((x): x is TeamId => !!x);
      const teams = byRating(state, [...t.invited, ...qualified]);
      t.main = buildSingleElim(
        state,
        t.id,
        'main',
        teams,
        1,
        CUP.main.bestOf,
        CUP.main.days.map((d) => dayIn(t.month, d)),
      );
      const userIn = qualified.includes(state.userTeamId);
      postMessage(
        state,
        'tournament',
        userIn ? `Qualified for the ${t.name}!` : `${t.name}: qualifier over`,
        `${qualified.map((x) => teamOf(state, x).name).join(' and ')} qualify for the main event. ` +
          (userIn
            ? `Semifinals are on ${formatDate(dayIn(t.month, CUP.main.days[0] as number))}.`
            : t.invited.includes(state.userTeamId)
              ? ''
              : `Your team is out this month. Next month's Cup brings another chance.`),
      );
    }

    if (t.main && stageDone(state, t.main)) finishTournament(state, t);
  }
}

function finishTournament(state: GameState, t: Tournament): void {
  const main = t.main as Stage;
  const rounds = stageRounds(state, main);
  const all = main.seriesIds.map((id) => seriesById(state, id));
  const final = all.find((s) => s.round === rounds) as Series;
  const champion = final.winner as TeamId;
  const runnerUp = (final.teamA === champion ? final.teamB : final.teamA) as TeamId;
  const semis = all.filter((s) => s.round === rounds - 1);
  const thirds = semis.map((s) => (s.teamA === s.winner ? s.teamB : s.teamA) as TeamId);

  t.placements = [
    { teamId: champion, place: 1, prize: CUP.prizes[1] ?? 0 },
    { teamId: runnerUp, place: 2, prize: CUP.prizes[2] ?? 0 },
    ...thirds.map((teamId) => ({ teamId, place: 3, prize: CUP.prizes[3] ?? 0 })),
  ];
  t.finished = true;

  const mine = t.placements.find((p) => p.teamId === state.userTeamId);
  if (mine) {
    state.balance += mine.prize;
    state.ledger.push({
      day: state.day,
      label: `${t.name} prize (${placeLabel(mine.place)})`,
      amount: mine.prize,
    });
  }
  postMessage(
    state,
    'tournament',
    `${teamOf(state, champion).name} win the ${t.name}`,
    `Final: ${teamOf(state, champion).name} beat ${teamOf(state, runnerUp).name}. ` +
      (mine
        ? `You finished ${placeLabel(mine.place)} and earned $${mine.prize.toLocaleString('en-US')}.`
        : `Your team did not reach the playoffs this time.`),
  );
}

export function placeLabel(place: number): string {
  return place === 1 ? '1st' : place === 2 ? '2nd' : '3rd-4th';
}
