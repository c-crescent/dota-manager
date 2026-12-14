import type { GameState } from '../state/types';
import { isFirstOfMonth, monthOf } from './calendar';
import { postMessage } from './inbox';

export function monthlySalaries(state: GameState): number {
  return state.players.filter((p) => p.teamId === state.userTeamId).reduce((s, p) => s + p.salary, 0);
}

export function money(n: number): string {
  return `${n < 0 ? '-' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
}

/** Tick stage (after the day advances): on the 1st, pay the month just ended and post a summary. */
export function financesStage(state: GameState): void {
  if (!isFirstOfMonth(state.day) || state.day === 1) return;
  const month = monthOf(state.day) - 1;
  const salaries = monthlySalaries(state);
  state.balance -= salaries;
  state.ledger.push({ day: state.day, label: `Player salaries, month ${month}`, amount: -salaries });

  const entries = state.ledger.filter((e) => monthOf(e.day) === month || e.day === state.day);
  const income = entries.filter((e) => e.amount > 0).reduce((s, e) => s + e.amount, 0);
  const costs = entries.filter((e) => e.amount < 0).reduce((s, e) => s + e.amount, 0);
  postMessage(
    state,
    'finance',
    `Month ${month} finances`,
    `Income ${money(income)}, costs ${money(-costs)}, net ${money(income + costs)}. ` +
      `Balance: ${money(state.balance)}.`,
  );
}
