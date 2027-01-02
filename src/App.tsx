// The frame around every view: the menu and season picker on top, the sources at the bottom.
import { useEffect, useMemo, useRef } from "react";
import { Glossary } from "./Glossary";
import { Menu } from "./Menu";
import { partTotals, teamTotals } from "./numbers";
import { SAMPLE_PLAYER } from "./players";
import { SeasonPicker } from "./SeasonPicker";
import { teamName } from "./teamNames";
import type { Totals } from "./totals";
import { useChoices } from "./useChoices";
import { usePlace, VIEWS } from "./useView";
import { AllTeams } from "./views/AllTeams";
import { BodyParts } from "./views/BodyParts";
import { Leaders } from "./views/Leaders";
import { League } from "./views/League";
import { Players } from "./views/Players";
import { Share } from "./views/Share";
import { Team } from "./views/Team";
import { Weeks } from "./views/Weeks";

export function App({ totals }: { totals: Totals }) {
  const known = useMemo(() => [...new Set(totals.teams.map((row) => row.team))], [totals]);
  const { view, team, layer } = usePlace(known);
  const [{ season, part }, choose] = useChoices(totals);
  const { about, leagueSeasons, leagueMonths, recurrenceGaps, bodyParts, teams } = totals;
  const onSeason = (season: string) => choose({ season });
  const open = (address: string) => { window.location.hash = address; };
  const onPlayer = layer === 3 || view === "players";
  const name = onPlayer ? SAMPLE_PLAYER.name : layer === 2 && team ? teamName(team) : VIEWS[view];

  // A new view starts at its top, with the keyboard there too.
  const main = useRef<HTMLElement>(null);
  const shown = useRef(name);
  useEffect(() => {
    document.title = `${name} | Baseline Sports`;
    if (shown.current === name) return;
    shown.current = name;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [name]);

  return (
    <>
      <header>
        <div className="wide">
          <a className="name" href="#teams">Baseline Sports</a>
          <Menu view={view} />
          {/* A team's report has its own picker, and a timeline shows every season at once. */}
          {!onPlayer && layer === 1 && <SeasonPicker seasons={about.seasons} season={season} onSeason={onSeason} />}
          <Glossary />
        </div>
      </header>
      {/* The files say if their numbers are made up, so nobody can mistake them for real ones. */}
      {about.made_up && (
        <aside className="made-up" aria-label="About these numbers">
          <strong>Sample numbers.</strong> Everything here is made up, players too, to test the site.
        </aside>
      )}
      <main ref={main} tabIndex={-1}>
        {onPlayer && <Players seasons={about.seasons} team={team} />}
        {view === "teams" && layer === 1 && <AllTeams rows={teams} results={totals.teamResults} season={season} />}
        {view === "teams" && layer === 2 && team && (
          <Team totals={totals} team={team} season={season} onSeason={onSeason} />
        )}
        {view === "re-aggravations" && (
          <>
            <Share rows={leagueSeasons} season={season} onSeason={onSeason} />
            <Weeks rows={recurrenceGaps} season={season} />
          </>
        )}
        {view === "league" && (
          <>
            <League rows={leagueMonths} leagueSeasons={leagueSeasons} season={season} onSeason={onSeason} />
            <Leaders
              parts={partTotals(bodyParts, season)} teams={teamTotals(teams, season)} season={season}
              onPart={(part) => { choose({ part }); open("body-parts"); }}
              onTeam={(team) => open(`team-${team}`)}
            />
          </>
        )}
        {view === "body-parts" && (
          <BodyParts rows={bodyParts} part={part} onPart={(part) => choose({ part })}
            seasons={about.seasons} season={season} onSeason={onSeason} />
        )}
      </main>
      <footer>
        <div className="wide">
          <p>
            <strong>Injury data from <a href="https://www.nba.com">NBA.com</a> injury reports.</strong>{" "}
            Schedule, roster and draft data from{" "}
            <a href="https://sportsdataverse.org">SportsDataverse</a>,{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, reshaped here.
            Regular season only.
          </p>
          <p>
            A free project, not affiliated with or endorsed by the NBA. See how{" "}
            <a href="https://github.com/hscottv5/baseline-sports">the numbers</a> and{" "}
            <a href="https://github.com/hscottv5/baseline-sports-web">the site</a> are made.
          </p>
        </div>
      </footer>
    </>
  );
}
