# Core loop and time

The game advances one day per turn across a 360-day season. Sim to next event skips quiet days and stops at anything that needs you.

```mermaid
flowchart LR
    A["1. Read the inbox<br/>Events, bids, offers and owner messages<br/>Decide on each card"] --> B["2. Plan the day<br/>Pick Train, Scrim, Rest or Content<br/>Bid, sign or sell players; set tactics"]
    B --> C["3. Advance Day<br/>Activity effects, matches, random events<br/>Finances settle on the 1st of the month"]
    C --> D["4. Next day<br/>Sim to next event repeats steps 3 and 4<br/>until a decision, match or deadline"]
    D --> A
```

Match days lock the activity: the series is simulated and its log is shown.

## Season structure

- One season is 12 months (~360 days), ending with the World Championship.
- Balance patches arrive every 6-8 weeks.
- The offseason is the last ~2 weeks: the owner reviews the season, contracts expire and new targets are set.
