# Release roadmap

The game ships in 10 versions. 0.1 is a playable vertical slice through every core step, each version after it deepens one area, 0.9 is the content-complete beta, and 1.0 is the release.

```mermaid
flowchart LR
    subgraph core["Core game"]
        v01["0.1 Vertical slice"] --> v02["0.2 Player depth"] --> v03["0.3 Draft and meta"]
    end
    subgraph world["Competitive world"]
        v04["0.4 Full season"] --> v05["0.5 Living world"]
    end
    subgraph mgmt["Management systems"]
        v06["0.6 Economy and sponsors"] --> v07["0.7 Transfer market and contracts"] --> v08["0.8 Staff and campaign"]
    end
    subgraph ship["Beta and release"]
        v09["0.9 Events and patches (beta)"] --> v10["1.0 Release"]
    end
    v03 --> v04
    v05 --> v06
    v08 --> v09
```

Each version ends playable and keeps saves from the version before it. Every version lists its scope, build steps in order and the checks that mark it done.

| Version | Focus |
| --- | --- |
| [0.1](v0.1-vertical-slice.md) | Vertical slice (built) |
| [0.2](v0.2-player-depth.md) | Player depth |
| [0.3](v0.3-draft-and-meta.md) | Draft and meta |
| [0.4](v0.4-full-season.md) | Full season |
| [0.5](v0.5-living-world.md) | Living world |
| [0.6](v0.6-economy-and-sponsors.md) | Economy and sponsors |
| [0.7](v0.7-transfers-and-contracts.md) | Transfer market and contracts |
| [0.8](v0.8-staff-and-campaign.md) | Staff and campaign |
| [0.9](v0.9-events-and-patches.md) | Events and patches (beta) |
| [1.0](v1.0-release.md) | Release |

Design details: [../gdd/](../gdd/README.md).
