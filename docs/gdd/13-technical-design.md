# Technical design

The game is TypeScript + Vite with no UI framework: plain DOM and small render helpers.

| Folder | Holds |
| --- | --- |
| `src/main.ts` | Startup and screen routing |
| `src/state/` | GameState types, save/load (localStorage + JSON export/import), save migrations |
| `src/sim/` | Seeded random generator, match sim, draft, player development |
| `src/systems/` | Calendar, activities, finances, transfers, contracts, sponsors, tournaments, events, owner, AI teams |
| `src/data/` | Heroes, regions, names, events, sponsor templates, tournament templates, owner targets |
| `src/gen/` | World generation: players, teams, staff, season calendar |
| `src/ui/` | Screens, components (table, stat bar, card, modal), theme CSS |

- **State:** one serializable GameState object. Systems are near-pure functions of `(state, rng)` that return the next state, and the UI re-renders on change.
- **Daily tick:** `tickDay(state)` runs in order: activity effects, matches, events, monthly finances (on the 1st), AI market moves, contract checks, season rollover.
- **Randomness:** a seeded generator stored in the state, for reproducible play and easier debugging.
- **Saves:** autosave to localStorage, JSON export and import, a version field with a migrations list.
- **Tests:** Vitest for sim balance, finances and tournament brackets.
