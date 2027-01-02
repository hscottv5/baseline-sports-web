import { Fragment, useState } from "react";
import { rank, whole } from "../numbers";
import { teamName } from "../teamNames";
import { lanes, place, SAMPLE_PLAYER, type PlayerInjury } from "../players";

const MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr"];
const day = (date: string) =>
  new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const games = (count: number) => `${count} ${count === 1 ? "game" : "games"} missed`;
const kind = (row: PlayerInjury) => (row.illness ? "illness" : row.parent ? "recurrent" : "new");

type Props = { seasons: string[]; team: string | null };

export function Players({ seasons, team }: Props) {
  const { name, position, injuries } = SAMPLE_PLAYER;
  const real = injuries.filter((row) => !row.illness);
  const back = real.filter((row) => row.parent);
  const parts = [...Map.groupBy(back, (row) => row.part)];
  const worst = rank(parts, ([, rows]) => rows.length, ([part]) => part)[0];

  // Start on the injury that came back last, so the panel shows what a link looks like.
  const [picked, setPicked] = useState(back.at(-1) ?? injuries[0]!);
  const family = picked.parent ?? picked.id;
  const related = injuries.filter((row) => row.id === family || row.parent === family);

  return (
    <section className="wide" aria-labelledby="player-title">
      <nav className="crumbs" aria-label="Way back">
        <a href="#teams">All teams</a>
        {team && <> / <a href={`#team-${team}`}>{teamName(team)}</a></>} / {name}
      </nav>
      <h1 id="player-title">{name}</h1>
      <p className="unit">{position}. A made-up player, to show how a timeline works.</p>
      <dl className="figures">
        <div><dt>Injuries</dt><dd>{real.length}</dd></div>
        <div><dt>Recurring</dt><dd>{back.length}</dd></div>
        <div><dt>Games missed</dt><dd>{whole(real.reduce((total, row) => total + row.gamesLost, 0))}</dd></div>
        <div><dt>Top recurring</dt><dd>{worst ? worst[0] : "None"}</dd></div>
      </dl>

      <ul className="key" aria-label="Colours">
        <li className="new">New injury</li><li className="recurrent">Recurring</li><li className="illness">Illness</li>
      </ul>
      <div className="timeline">
        <div className="months" aria-hidden="true">{MONTHS.map((month) => <span key={month}>{month}</span>)}</div>
        {seasons.map((season) => {
          const rows = injuries.filter((row) => row.season === season);
          const lane = lanes(rows);
          const height = Math.max(1, ...[...lane.values()].map((value) => value + 1));
          return (
            <Fragment key={season}>
              <h2>{season}</h2>
              <div className="track" style={{ height: `${height * 2.75}rem` }}>
                {/* A line from each injury to the next time it came back. */}
                {rows.filter((row) => row.parent).map((row) => {
                  const before = rows.filter((old) => old.first < row.first && (old.id === row.parent || old.parent === row.parent)).at(-1)!;
                  const from = place(before.last, season);
                  return <s key={row.id} style={{ left: `${from}%`, width: `${place(row.first, season) - from}%`, top: `${lane.get(row.id)! * 2.75 + 1.375}rem` }} />;
                })}
                {rows.map((row) => {
                  const left = place(row.first, season);
                  return (
                    <button
                      key={row.id} type="button" aria-pressed={row === picked}
                      className={`${kind(row)}${related.includes(row) ? " related" : ""}`}
                      style={{ left: `${left}%`, width: `${place(row.last, season) - left}%`, top: `${lane.get(row.id)! * 2.75}rem` }}
                      aria-label={`${row.details}, ${day(row.first)} to ${day(row.last)}, ${games(row.gamesLost)}${row.parent ? ", came back" : ""}`}
                      onClick={() => setPicked(row)}
                    ><i /></button>
                  );
                })}
              </div>
            </Fragment>
          );
        })}
      </div>

      <aside className="panel" aria-live="polite" aria-label="Picked injury">
        <h2>{picked.details}</h2>
        <p>Listed from {day(picked.first)} to {day(picked.last)}, with {games(picked.gamesLost)}.</p>
        {related.length > 1 && (
          <>
            <h3>The same injury that season</h3>
            <ol className="chain">
              {related.map((row) => (
                <li key={row.id}>
                  <button type="button" aria-pressed={row === picked} onClick={() => setPicked(row)}>
                    {day(row.first)}: {row.details}, {games(row.gamesLost)}
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}
      </aside>

      <details>
        <summary>Show every injury as a table</summary>
        <div className="scroll" tabIndex={0} role="region" aria-label="Every injury">
          <table>
            <thead><tr><th scope="col">First listed</th><th scope="col">Last listed</th><th scope="col">Injury</th><th scope="col">Games missed</th><th scope="col">Recurring</th></tr></thead>
            <tbody>
              {injuries.map((row) => (
                <tr key={row.id}><th scope="row">{day(row.first)}</th><td>{day(row.last)}</td><td>{row.details}</td><td>{row.gamesLost}</td><td>{row.parent ? "Yes" : "No"}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
