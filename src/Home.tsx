import { NoBreak } from "./NoBreak";
import { RecurrentShareChart } from "./RecurrentShareChart";
import { describeShare, percent } from "./share";
import type { LeagueSeason } from "./totals";

export function Home({ leagueSeasons }: { leagueSeasons: LeagueSeason[] }) {
  const summary = describeShare(leagueSeasons);
  return (
    <>
      <h1>NBA injuries that come back</h1>
      <p className="lead">
        When a player hurts the same body part, on the same side, again in the same season, it is a
        re-aggravation and not a new injury.
      </p>

      <figure aria-labelledby="share-title">
        <figcaption>
          <h2 id="share-title"><NoBreak text="Share of injuries that are re-aggravations" /></h2>
          {summary && <p className="summary"><NoBreak text={summary} /></p>}
        </figcaption>
        <RecurrentShareChart seasons={leagueSeasons} />

        {/* Every number in the chart, for screen readers and for anyone who prefers a table. */}
        <details>
          <summary>Show the numbers as a table</summary>
          <table>
            <thead>
              <tr>
                <th scope="col">Season</th>
                <th scope="col">Injuries</th>
                <th scope="col">Re-aggravations</th>
                <th scope="col">Share</th>
              </tr>
            </thead>
            <tbody>
              {leagueSeasons.map((row) => (
                <tr key={row.season}>
                  <th scope="row">{row.season}</th>
                  <td>{row.injuries.toLocaleString("en-US")}</td>
                  <td>{row.recurrent_injuries.toLocaleString("en-US")}</td>
                  <td>{row.recurrent_injury_percent === null ? "None" : percent(row.recurrent_injury_percent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <p className="note">
          Regular season only. Counts injuries that cost a player at least one game. An injury that
          returns within five team games counts as the same one, so it is not in the share.
        </p>
      </figure>
    </>
  );
}
