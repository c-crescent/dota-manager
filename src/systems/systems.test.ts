import { describe, expect, it } from 'vitest';
import { CUP } from '../data/tournament';
import { Rng } from '../sim/rng';
import type { GameState } from '../state/types';
import { ACTIVITIES, applyEffect, spendDevelopment } from './activities';
import { dayIn, formatDate, monthOf } from './calendar';
import { monthlySalaries } from './finances';
import { newGame } from './newGame';
import { tickDay, tickDays } from './tick';
import { buildSingleElim, seedOrder, seriesById } from './tournaments';

const opts = { teamName: 'Test Five', tag: 'TST', colors: { primary: '#f00', secondary: '#fff' }, seed: 7 };

describe('calendar', () => {
  it('uses 30-day months', () => {
    expect(monthOf(30)).toBe(1);
    expect(monthOf(31)).toBe(2);
    expect(formatDate(31)).toBe('Month 2, Day 1');
    expect(dayIn(2, 8)).toBe(38);
  });
});

describe('brackets', () => {
  it('seeds a bracket in standard order', () => {
    expect(seedOrder(8)).toEqual([1, 8, 4, 5, 2, 7, 3, 6]);
  });

  it('runs 7 teams down to 2 in 5 series, with a bye for the top seed', () => {
    const s = newGame(opts);
    const teams = s.teams.slice(0, 7).map((t) => t.id);
    const before = s.series.length;
    const stage = buildSingleElim(s, 'x', 'qualifier', teams, 2, 1, [100, 101]);
    expect(stage.seriesIds).toHaveLength(5);
    expect(s.series.length - before).toBe(5);
    const round1 = stage.seriesIds.map((id) => seriesById(s, id)).filter((x) => x.round === 1);
    expect(round1).toHaveLength(3);
    expect(round1.flatMap((x) => [x.teamA, x.teamB])).not.toContain(teams[0]);
    expect(stage.outputs).toHaveLength(2);
  });

  it('builds a 4-team playoff with semis and a final', () => {
    const s = newGame(opts);
    const stage = buildSingleElim(
      s,
      'x',
      'main',
      s.teams.slice(0, 4).map((t) => t.id),
      1,
      3,
      [100, 102],
    );
    expect(stage.seriesIds).toHaveLength(3);
    expect(stage.outputs).toHaveLength(1);
  });
});

describe('activities', () => {
  it('changes fatigue and morale, clamped to 0-100', () => {
    const s = newGame(opts);
    const p = structuredClone(s.players[0]!);
    p.fatigue = 98;
    p.morale = 1;
    applyEffect(p, ACTIVITIES.train, new Rng(1));
    expect(p.fatigue).toBe(100);
    expect(p.morale).toBe(0);
    applyEffect(p, ACTIVITIES.rest, new Rng(1));
    expect(p.fatigue).toBe(85);
    expect(p.morale).toBe(4);
  });

  it('turns development into attribute points', () => {
    const s = newGame(opts);
    const p = structuredClone(s.players[0]!);
    const total = () => Object.values(p.attrs).reduce((a, b) => a + b, 0);
    const before = total();
    p.devProgress = 3.5;
    spendDevelopment(p, new Rng(1));
    expect(total()).toBe(before + 3);
    expect(p.devProgress).toBeCloseTo(0.5);
  });

  it('skips the activity on match days', () => {
    let s: GameState = newGame(opts);
    s = tickDays(s, CUP.qualifier.days[0]! - 1);
    const userSeries = s.series.find(
      (x) => x.day === s.day && (x.teamA === s.userTeamId || x.teamB === s.userTeamId),
    );
    expect(userSeries).toBeDefined();
    s.plan.activity = 'rest';
    const before = s.players.find((p) => p.teamId === s.userTeamId)!;
    const after = tickDay(s).players.find((p) => p.id === before.id)!;
    // A rest day would lower fatigue; a match raises it by 10 (then 3 recovery) per series.
    expect(after.fatigue).toBeGreaterThan(before.fatigue);
  });
});

describe('a month of the Cup', () => {
  it('plays the qualifier, the main event and pays prizes and salaries', () => {
    const start = newGame(opts);
    const s = tickDays(start, 30);
    const cup = s.tournaments.find((t) => t.month === 1)!;
    expect(cup.finished).toBe(true);
    expect(cup.main).not.toBeNull();
    expect(cup.placements.map((p) => p.place).sort()).toEqual([1, 2, 3, 3]);
    expect(new Set(cup.placements.map((p) => p.teamId)).size).toBe(4);
    for (const id of [...cup.qualifier.seriesIds, ...cup.main!.seriesIds])
      expect(seriesById(s, id).winner).not.toBeNull();

    const prize = cup.placements.find((p) => p.teamId === s.userTeamId)?.prize ?? 0;
    expect(s.balance).toBe(start.balance + prize - monthlySalaries(start));
    const ledgerSum = s.ledger.reduce((a, e) => a + e.amount, 0);
    expect(start.balance + ledgerSum).toBe(s.balance);
    expect(s.tournaments.some((t) => t.month === 2)).toBe(true);
  });
});
