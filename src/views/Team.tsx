// Layer 2: one team's injury report. The same page for every team, filled with its own numbers.
import { useRef } from "react";
import { Ball } from "../charts/Ball";
import { type CalendarHandle, MonthCalendar } from "../charts/MonthCalendar";
import { WinningMonths } from "../charts/WinningMonths";
import { ordinal, when } from "../findings";
import { ALL, calendarMonths, millions, rank, rosterPlayers, teamCosts, teamStats, teamTotals } from "../numbers";
import { describeResult } from "../results";
import { Picker } from "../Picker";
import { SeasonPicker } from "../SeasonPicker";
import { teamStrip } from "../teamColors";
import { teamName } from "../teamNames";
import type { Totals } from "../totals";
import { Costs } from "./Costs";
import { Roster } from "./Roster";
import { useStats } from "./Stats";

type Props = { totals: Totals; team: string; season: string; onSeason: (season: string) => void };

export function Team({ totals, team, season, onSeason }: Props) {
  const calendar = useRef<CalendarHandle>(null);
  const name = teamName(team);
  const all = teamTotals(totals.teams, season);
  const ranked = rank(all, (row) => row.gamesLost, (row) => teamName(row.team));
  const mine = all.find((row) => row.team === team)!;
  const { record, long } = describeResult(totals.teamResults, team, season);
  const months = calendarMonths(totals, team, season);
  const costs = teamCosts(totals, team, season);
  const { ovals, details } = useStats(teamStats(totals, team, season), team, {
    value: millions(costs.mine), place: costs.place, body: <Costs costs={costs} name={name} season={season} />,
  });
  return (
    <>
      <Ball strip={teamStrip(team)} below={<>{ovals}{details}</>}>
        <div className="team-top">
          <div>
            <nav className="crumbs" aria-label="Way back"><a href="#teams">All teams</a> / {name}</nav>
            <div className="team-bar">
              <SeasonPicker seasons={totals.about.seasons} season={season} onSeason={onSeason} />
              <Picker
                id="team" label="Team" value={team} onPick={(key) => { window.location.hash = `team-${key}`; }}
                options={all.map((row) => ({ value: row.team, text: teamName(row.team) })).toSorted((a, b) => a.text.localeCompare(b.text))}
              />
            </div>
            <h1>{name}</h1>
            <p className="result"><b>{record}</b> <span>{long}</span></p>
            <p className="lead">
              {ordinal(ranked.indexOf(mine) + 1)} most games missed of {all.length} teams <span className="no-break">{when(season)}</span>.
            </p>
          </div>
          <p className="report-title">Injury report</p>
          <WinningMonths months={months} onPick={(month) => calendar.current?.show(month)} />
        </div>
      </Ball>

      <section className="wide" aria-labelledby="months-title">
        <MonthCalendar
          ref={calendar}
          months={months}
          team={team} season={season}
          hint={season === ALL ? "Pick a month for its details, or one season to see its games." : "Pick a month or a game for its details."}
        />
      </section>

      <Roster players={rosterPlayers(totals, team, season)} />
    </>
  );
}
