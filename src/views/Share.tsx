// How many injuries are the same one again, season by season.
import { Ball } from "../charts/Ball";
import { shareFinding } from "../findings";
import { leagueShare, percent, whole } from "../numbers";
import { SeasonBars } from "../charts/SeasonBars";
import type { LeagueSeason } from "../totals";

type Props = { rows: LeagueSeason[]; season: string; onSeason: (season: string) => void };

export function Share({ rows, season, onSeason }: Props) {
  const { injuries, recurrent, share } = leagueShare(rows, season);
  return (
    <Ball>
      <div className="split">
        <div>
          <h1>{shareFinding(share, season)}</h1>
          <p className="lead">
            {whole(recurrent)} of {whole(injuries)} injuries were recurring
          </p>
        </div>
        <div>
          <h2>Recurring rate</h2>
          <SeasonBars
            label="Recurring rate, by season"
            bars={rows.map((row) => {
              const value = row.recurrent_injury_percent ?? 0;
              return { season: row.season, value, text: percent(value) };
            })}
            picked={season}
            onPick={onSeason}
          />
          <p className="hint">Pick a season to update every view.</p>
        </div>
      </div>
    </Ball>
  );
}
