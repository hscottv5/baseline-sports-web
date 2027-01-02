# Baseline Sports Web

A free web app showing NBA injury trends: which injuries come back, which body parts cost the most games, and how that changes from season to season.

The numbers come from [baseline-sports](https://github.com/hscottv5/baseline-sports), which turns the NBA's official injury reports into tested season totals. This repo holds only the website, not the injury data.

**Status:** in development. The design is done with made-up numbers and players. The tables behind the team pages are still to be built in baseline-sports.

## What it shows

- **Teams:** every team by games missed. Pick one for its injury report: what the missed games cost, a calendar of the season with every game, and who was out.
- **Key players (KP) and key reserves (KR):** the top five in minutes per game on each team, and the next three.
- **Re-aggravations, League and Body parts:** how often injuries come back, the worst months, and where players get hurt.
- **Players:** a sample timeline of one made-up player.

The Glossary button on every page explains each number.

## Run it

You need [Node.js](https://nodejs.org) 24, or another version from 22.12.

```bash
npm ci         # once, and after package-lock.json changes
npm run dev    # then open http://localhost:5173
```

This uses the numbers and players in `sample/`, which are all made up. A banner on the page says so.

`npm run dev:real` is for the real numbers on your own computer, from `baseline export` in a copy of baseline-sports next to this one. It does not work yet, because that export has no `team-…` files. The real files stay in the other repo's git-ignored `data/` folder.

## How it works

1. `baseline export` saves the season totals as small JSON files.
2. The build checks every file against `src/totals.ts`. It stops at a missing field, an extra field or a file it does not expect, so nothing can slip in by accident.
3. Vite puts the numbers and the pages together into plain files in `dist/`. The site has no server and no database.

The league, body part and `teams.json` samples come from `tests/sample_export.py` in baseline-sports. The `team-…` samples were made separately, and will move there with their tables.

## Test it

```bash
npm run lint
npm test                                # small tests, with Vitest
npx playwright install chromium         # once
npm run test:pages                      # builds the site and opens it, with Playwright
```

The page tests run at computer and phone size. They compare the pages with the files behind them, use them by mouse and by keyboard, and look for accessibility problems with axe in light and dark mode. GitHub Actions runs everything on each pull request, always with the made-up numbers.

## Sources

Injury data: NBA.com injury reports. Schedule, roster and draft data: [SportsDataverse](https://sportsdataverse.org), CC BY 4.0, reshaped here.

Not affiliated with or endorsed by the NBA.
