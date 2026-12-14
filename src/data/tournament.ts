/** The Northreach Cup, played every month. Days are days of the month. */
export const CUP = {
  name: 'Northreach Cup',
  invites: 2,
  qualifier: { days: [8, 9], bestOf: 1 as const, slotsOut: 2 },
  main: { days: [20, 22], bestOf: 3 as const },
  /** By place: 1st, 2nd, 3rd-4th (each). */
  prizes: { 1: 8_000, 2: 4_000, 3: 1_500 } as Record<number, number>,
};
