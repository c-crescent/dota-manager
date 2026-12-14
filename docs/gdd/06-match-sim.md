# Match simulation

Matches are calculated from stats and shown as a text play-by-play. Series are best-of-1, 3 or 5, and every game runs these steps:

1. **Draft.** Both teams pick heroes automatically from their strategy settings. The draft score combines comfort, meta tier, composition (archetype coverage) and counters. The Coach and Analyst add bonuses.
2. **Phases.** The game is played as Laning (~0-12 min), Mid game and Late game. Each phase compares team strength, built from role ratings × the hero's rating for that phase × fatigue, morale and form × synergy × ping. Randomness is scaled by each player's Consistency.
3. **Key moments.** 6-12 generated events (first blood, the big objective boss, teamfights, high-ground pushes, throws) build the text log and move an advantage meter.
4. **Result.** The game produces a win or loss, a match rating for each player (feeding form, fame and market value) and morale changes.

The log plays line by line with skip and speed controls. The sim uses a seeded random generator stored in the save, so the same save replays the same way.

## Emergency stand-in

If a player can't play during a tournament, a stand-in plays for that event only, with a performance penalty.
