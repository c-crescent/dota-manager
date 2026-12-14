# Tournaments and regions

Every event, at every tier, has open qualifiers in each region. Good results earn direct invites, and total circuit points earn a World Championship slot.

```mermaid
flowchart LR
    OQ["Open qualifier<br/>One per region, for every tier"] --> EV["Tier 1-3 event<br/>Prize money<br/>Points by placement"]
    EV --> PTS["Circuit points<br/>Held by the registered lineup"]
    PTS --> WC["World Championship<br/>Season finale<br/>Top teams by points"]
    PTS -. "direct invite: skip the open qualifier" .-> EV
    PEN["Roster change<br/>-20% per starter replaced from outside"] --> PTS
    WCQ["WC qualifier<br/>Regional open slots fill the rest"] --> WC
```

Roster changes cut points, which can cost an invite or a World Championship slot.

| Tier | Per season | Format | Entry | Prize and points |
| --- | --- | --- | --- | --- |
| Tier 3 | Many | Online, regional | Open qualifier | Small |
| Tier 2 | Several | Regional or cross-region | Open qualifier or direct invite | Moderate |
| Tier 1 (Major) | ~4 | LAN | Regional open qualifier, then closed qualifier, or direct invite | Large |
| World Championship | 1 | LAN, season finale | Top teams by points, plus regional open qualifier slots | Largest |

- **Formats:** group stage (round robin, Bo1 or Bo2), then single or double elimination playoffs, built from templates.
- **Invite score:** circuit points plus placements in the last 2 events.
- **Calendar:** shows sign-up deadlines, entry fees, location and whether you're invited or must qualify. Events can clash, so you choose.

## Regions

There are 6 fictional regions, each with its own AI teams, sponsor pool, cost of living and ping to other regions. You pick a home region at the start. Home qualifiers have no penalty. Another region's online qualifier adds a ping penalty, and LAN events cost travel money and add fatigue.
