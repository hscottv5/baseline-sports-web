// The frame around every page: the name on top, the sources at the bottom.
import { Home } from "./Home";
import type { About, LeagueSeason } from "./totals";

export function App({ about, leagueSeasons }: { about: About; leagueSeasons: LeagueSeason[] }) {
  return (
    <>
      {/* The files say if their numbers are made up, so nobody can mistake them for real ones. */}
      {about.made_up && (
        <aside className="made-up" aria-label="About these numbers">
          <strong>Sample numbers.</strong> Everything on this page is made up, to test the site.
        </aside>
      )}
      <header>
        <p className="name">Baseline Sports</p>
      </header>
      <main>
        <Home leagueSeasons={leagueSeasons} />
      </main>
      <footer>
        <p>
          <strong>Injury data from <a href="https://www.nba.com">NBA.com</a> injury reports.</strong>{" "}
          Schedule, roster and draft data from{" "}
          <a href="https://sportsdataverse.org">SportsDataverse</a>,{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, reshaped here.
        </p>
        <p>
          A free project, not affiliated with or endorsed by the NBA. See how{" "}
          <a href="https://github.com/hscottv5/baseline-sports">the numbers</a> and{" "}
          <a href="https://github.com/hscottv5/baseline-sports-web">the site</a> are made.
        </p>
      </footer>
    </>
  );
}
