import type { LogLine, Phase } from '../state/types';
import type { Rng } from './rng';

export interface LogPick {
  handle: string;
  hero: string;
}

export interface LogPhase {
  name: Phase;
  /** This phase's change to the advantage (positive favours A). */
  contribution: number;
  /** Advantage before the phase. */
  before: number;
  /** Raw phase strength edge, used to tilt who wins each moment. */
  delta: number;
}

export interface LogContext {
  tagA: string;
  tagB: string;
  picksA: LogPick[];
  picksB: LogPick[];
}

const WINDOWS: Record<Phase, [number, number]> = { laning: [1, 12], mid: [13, 30], late: [31, 48] };
const PHASE_LABEL: Record<Phase, string> = {
  laning: 'the laning phase',
  mid: 'the mid game',
  late: 'the late game',
};
const LANES = ['top', 'mid', 'bottom'];

export function goldText(advantage: number, ctx: LogContext): string {
  const gold = Math.round(Math.abs(advantage) * 100) / 10;
  if (gold < 0.5) return 'Gold is even';
  return `${advantage > 0 ? ctx.tagA : ctx.tagB} lead by ${gold.toFixed(1)}k gold`;
}

type Moment = (r: Rng, w: { tag: string; other: string; k: LogPick; k2: LogPick; v: LogPick }) => string;

const fmt = (p: LogPick) => `${p.handle} (${p.hero})`;

const LANING: Moment[] = [
  (r, w) => `${fmt(w.k)} kills ${fmt(w.v)} in the ${r.pick(LANES)} lane.`,
  (_, w) => `${w.k.handle} and ${w.k2.handle} collapse on ${fmt(w.v)} for a quick kill.`,
  (r, w) => `${w.tag} take the first tower in the ${r.pick(LANES)} lane.`,
  (r, w) => `${fmt(w.k)} wins the lane against ${w.v.handle}, ${r.int(12, 30)} last hits up.`,
];
const MID: Moment[] = [
  (_, w) => `${w.tag} smoke up and catch ${fmt(w.v)} in the jungle.`,
  (r, w) => {
    const lost = r.int(0, 2);
    return `${w.tag} win a ${r.int(lost + 2, 5)}-for-${lost} teamfight around the river.`;
  },
  (_, w) => `${w.tag} slay the Pit Warden, and ${fmt(w.k)} claims its shield.`,
  (_, w) => `${w.tag} push down two outer towers.`,
];
const LATE: Moment[] = [
  (r, w) => `${w.tag} win a big teamfight; ${fmt(w.k)} gets ${r.int(2, 4)} kills.`,
  (_, w) => `${w.tag} take the Pit Warden again and group up.`,
  (r, w) => `${w.tag} break the ${r.pick(LANES)} high ground and take the barracks.`,
  (_, w) => `${fmt(w.k)} picks off ${fmt(w.v)} before the fight starts.`,
];
const THROW: Moment = (_, w) =>
  `${w.other} overextend and get caught. ${w.tag} wipe them and claw back into the game!`;

/** Builds 6-12 key moments and phase summaries for one game. */
export function buildLog(rng: Rng, ctx: LogContext, phases: LogPhase[], winnerSide: 'A' | 'B'): LogLine[] {
  const lines: LogLine[] = [];
  let firstBlood = true;

  for (const ph of phases) {
    const [lo, hi] = WINDOWS[ph.name];
    const n = rng.int(2, 4);
    const minutes = Array.from({ length: n }, () => rng.int(lo, hi)).sort((a, b) => a - b);
    const fav: 'A' | 'B' = ph.contribution >= 0 ? 'A' : 'B';
    const pFav = Math.max(0.55, Math.min(0.85, 0.5 + Math.abs(ph.delta) * 0.6));
    const trailing: 'A' | 'B' | null = ph.before > 0.05 ? 'B' : ph.before < -0.05 ? 'A' : null;

    minutes.forEach((minute, i) => {
      const side: 'A' | 'B' = rng.chance(pFav) ? fav : fav === 'A' ? 'B' : 'A';
      const mine = side === 'A' ? ctx.picksA : ctx.picksB;
      const theirs = side === 'A' ? ctx.picksB : ctx.picksA;
      const w = {
        tag: side === 'A' ? ctx.tagA : ctx.tagB,
        other: side === 'A' ? ctx.tagB : ctx.tagA,
        k: rng.pick(mine),
        k2: rng.pick(mine),
        v: rng.pick(theirs),
      };
      if (w.k2 === w.k) w.k2 = mine[(mine.indexOf(w.k) + 1) % mine.length] as LogPick;
      let text: string;
      if (firstBlood) {
        text = `First blood! ${fmt(w.k)} kills ${fmt(w.v)}.`;
        firstBlood = false;
      } else if (ph.name === 'late' && trailing === side && rng.chance(0.35)) {
        text = THROW(rng, w);
      } else {
        const list = ph.name === 'laning' ? LANING : ph.name === 'mid' ? MID : LATE;
        text = rng.pick(list)(rng, w);
      }
      lines.push({ minute, text, side, advantage: ph.before + (ph.contribution * (i + 1)) / n });
    });

    const after = ph.before + ph.contribution;
    const last = minutes[minutes.length - 1] ?? hi;
    lines.push({
      minute: ph.name === 'late' ? last : hi,
      text: `End of ${PHASE_LABEL[ph.name]}. ${goldText(after, ctx)}.`,
      side: null,
      advantage: after,
    });
  }

  const final = lines[lines.length - 1] as LogLine;
  const tag = winnerSide === 'A' ? ctx.tagA : ctx.tagB;
  lines.push({
    minute: final.minute + rng.int(1, 3),
    text: `${tag} storm the base and destroy the Ancient. GG!`,
    side: winnerSide,
    advantage: final.advantage,
  });
  return lines;
}
