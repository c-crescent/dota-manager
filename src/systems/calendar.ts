export const DAYS_PER_MONTH = 30;

export function monthOf(day: number): number {
  return Math.floor((day - 1) / DAYS_PER_MONTH) + 1;
}

export function dayOfMonth(day: number): number {
  return ((day - 1) % DAYS_PER_MONTH) + 1;
}

/** The absolute day for a day-of-month in a given month. */
export function dayIn(month: number, dom: number): number {
  return (month - 1) * DAYS_PER_MONTH + dom;
}

export function isFirstOfMonth(day: number): boolean {
  return dayOfMonth(day) === 1;
}

export function formatDate(day: number): string {
  return `Month ${monthOf(day)}, Day ${dayOfMonth(day)}`;
}
