import { MonthChart } from "../charts/MonthChart";
import { SeasonBars } from "../charts/SeasonBars";
import { monthFinding, when } from "../findings";
import { ALL, monthTotals, oneDecimal } from "../numbers";
import type { LeagueMonth, LeagueSeason } from "../totals";

type Props = {
  rows: LeagueMonth[]; leagueSeasons: LeagueSeason[]; season: string; onSeason: (season: string) => void;
};

export function League({ rows, leagueSeasons, season, onSeason }: Props) {
  const months = monthTotals(rows, season);
  return (
    <section className="wide" aria-labelledby="months-title">
      <h1 id="months-title">{monthFinding(months)}, {when(season)}</h1>
      <p className="unit">Players out per game</p>
      <div className="split">
        <MonthChart
          main={{ name: season === ALL ? "All seasons" : season, values: months }}
          others={leagueSeasons.filter((row) => row.season !== season).map((row) => (
            { name: row.season, values: monthTotals(rows, row.season) }))}
        />
        <div className="panel">
          <h2>By season</h2>
          <SeasonBars
            label="Players out per team per game, by season"
            bars={leagueSeasons.map((row) => {
              const value = row.injury_games_lost_per_team_game;
              return { season: row.season, value, text: oneDecimal(value) };
            })}
            picked={season}
            onPick={onSeason}
          />
        </div>
      </div>
    </section>
  );
}
