# Hero reference data (placeholder)

Real Dota 2 hero data, compiled for building and tuning the game's hero system. **It uses real hero names, so it is a placeholder only:** the [GDD](../../gdd/01-overview.md) requires fictional heroes, so every name must be swapped out before anything ships.

| File | Holds |
| --- | --- |
| `heroes.json` | All 128 heroes: id, name, internal name, primary attribute, attack type, roles and base stats |
| `heroes.csv` | The same data, one row per hero, with roles joined by `\|` |

- **Heroes:** 128 in all: 36 Strength, 34 Agility, 35 Intelligence and 23 Universal. These match the [Liquipedia hero grid](https://liquipedia.net/dota2/Portal:Heroes) for patch 7.42a, and the names follow its spelling.
- **Roles:** Valve's official role tags: Carry, Support, Nuker, Disabler, Initiator, Escape, Durable and Pusher.
- **Not included:** lane positions (1-5), power curves, meta tiers and counters. The game's own design sets these.

## Source

The data comes from [`odota/dotaconstants`](https://github.com/odota/dotaconstants) (`build/heroes.json`, MIT License, copyright The OpenDota Project), which is extracted from the Dota 2 game files. It was downloaded on 2026-12-14. Liquipedia's own pages couldn't be used: Liquipedia doesn't allow scraping and blocked automated access.
