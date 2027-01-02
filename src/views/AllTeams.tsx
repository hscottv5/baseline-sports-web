// Layer 1, and the first page: games missed by every team. Each one opens its own report.
import { useState } from "react";
import { Ball } from "../charts/Ball";
import { BarList } from "../charts/BarList";
import { teamFinding, when } from "../findings";
import { rank, teamTotals, whole, type TeamTotal } from "../numbers";
import { teamStrip } from "../teamColors";
import { teamName } from "../teamNames";
import { describeResult } from "../results";
import type { TeamResult, TeamSeason } from "../totals";

type Measure = "gamesLost" | "injuries" | "recurrent";
const MEASURES: Record<Measure, string> = {
  gamesLost: "Games missed", injuries: "Injuries", recurrent: "Recurring injuries",
};

export function AllTeams({ rows, results, season }: { rows: TeamSeason[]; results: TeamResult[]; season: string }) {
  const [measure, setMeasure] = useState<Measure>("gamesLost");
  const totals = teamTotals(rows, season);
  const ranked = rank(totals, (row) => row[measure], (row) => teamName(row.team));
  const all = (value: (row: TeamTotal) => number) => totals.reduce((total, row) => total + value(row), 0);
  const average = totals.length === 0 ? 0 : all((row) => row.gamesLost) / totals.length;

  return (
    <>
      <Ball>
        <h1>{teamFinding(totals)} {when(season)}</h1>
        <p className="lead">
          League average: {whole(Math.round(average))} games missed
        </p>
      </Ball>
      <section className="wide" aria-labelledby="teams-title">
        <h2 id="teams-title">All teams</h2>
        <div className="toggle" role="group" aria-label="Rank teams by">
          {Object.entries(MEASURES).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={measure === key} onClick={() => setMeasure(key as Measure)}>{label}</button>
          ))}
        </div>
        <div className="two-columns">
          <BarList
            label={`Teams by ${MEASURES[measure].toLowerCase()}, ${when(season)}`}
            recurrent={measure === "recurrent"}
            rows={ranked.map((row) => {
              const { record, short } = describeResult(results, row.team, season);
              return {
                key: row.team, name: teamName(row.team), under: `${record}, ${short}`,
                value: row[measure], text: whole(row[measure]), strip: teamStrip(row.team),
              };
            })}
            link={(team) => `#team-${team}`}
          />
        </div>
      </section>
    </>
  );
}
