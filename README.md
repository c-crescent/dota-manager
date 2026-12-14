# Dota Manager

A lightweight browser management game: run a Dota 2-style esports team, day by day. Design docs are in [docs/gdd](docs/gdd/README.md), and the build plan in [docs/roadmap](docs/roadmap/README.md).

## Commands

| Command             | Does                                                                                |
| ------------------- | ----------------------------------------------------------------------------------- |
| `npm install`       | Install dependencies                                                                |
| `npm run dev`       | Start the dev server                                                                |
| `npm run build`     | Typecheck and build to `dist/`                                                      |
| `npm test`          | Run the Vitest suite                                                                |
| `npm run lint`      | Run ESLint                                                                          |
| `npm run typecheck` | Run the TypeScript compiler without emitting                                        |
| `npm run format`    | Format with Prettier                                                                |
| `npm run e2e`       | Build, then play 30 days in a headless browser and check a reload restores the game |
