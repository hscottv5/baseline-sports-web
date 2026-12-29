# Baseline Sports Web

A free web app showing NBA injury trends: which injuries come back, which body parts cost the most games, and how that changes from season to season.

The numbers come from [baseline-sports](https://github.com/hscottv5/baseline-sports), which turns the NBA's official injury reports into tested season totals. This repo holds only the website, not the injury data.

**Status:** in development. The first chart is done: the share of injuries that are re-aggravations, by season.

## Run it

You need [Node.js](https://nodejs.org) 24, or another version from 22.12.

```bash
npm ci         # once, and after package-lock.json changes
npm run dev    # then open http://localhost:5173
```

This uses the numbers in `sample/`, which are all made up. A banner on the page says so.

To see the real numbers on your own computer, clone baseline-sports next to this repo, load its database, and run `baseline export` there. Then run `npm run dev:real` here. The real files stay in the other repo's git-ignored `data/` folder.

## How it works

1. `baseline export` saves the season totals as small JSON files.
2. The build checks every file against `src/totals.ts`. It stops at a missing field, an extra field or a file it does not expect, so nothing about a player can slip in.
3. Vite puts the numbers and the pages together into plain files in `dist/`. The site has no server and no database.

`python tests/sample_export.py ../baseline-sports-web/sample`, run in baseline-sports, makes the sample files again.

## Test it

```bash
npm run lint
npm test                                # small tests, with Vitest
npx playwright install chromium         # once
npm run test:pages                      # builds the site and opens it, with Playwright
```

The page tests run at computer and phone size. They compare the chart and its table with the file behind them, use the chart by mouse and by keyboard, and look for accessibility problems with axe in light and dark mode. GitHub Actions runs everything on each pull request, always with the made-up numbers.

## Sources

Injury data: NBA.com injury reports. Schedule, roster and draft data: [SportsDataverse](https://sportsdataverse.org), CC BY 4.0, reshaped here.

Not affiliated with or endorsed by the NBA.
