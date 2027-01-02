// Who on the team is missing time: its key players and reserves first, then
// everyone who missed a game. On a phone the
// injury is written below the name, because its own column doesn't fit.
import { Fragment, useState } from "react";
import { Mannequin } from "../charts/Mannequin";
import { PlayerName } from "../charts/PlayerName";
import { money, oneDecimal, whole, type RosterPlayer } from "../numbers";

const day = (date: string) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const games = (count: number) => `${whole(count)} ${count === 1 ? "game" : "games"}`;

/** The part of the body that cost the most games, and how many other parts there are. */
function Parts({ parts: [top, ...others] }: { parts: RosterPlayer["parts"] }) {
  if (!top) return <span className="part">None</span>;
  return (
    <span className="part">
      <Mannequin part={top.part} />{top.part}
      {others.length > 0 && <small>+{others.length} <span className="unseen">more: {others.map((row) => row.part).join(", ")}</span></small>}
    </span>
  );
}

/** A player in the table. The name opens a list of every injury, one by one. */
function Player({ row, most }: { row: RosterPlayer; most: number }) {
  const [open, setOpen] = useState(false);
  const id = `injuries-${row.id}`;
  return (
    <tbody className={open ? "open" : undefined}>
      <tr onClick={() => setOpen(!open)}>
        <th scope="row">
          <button type="button" aria-expanded={open} aria-controls={id}><PlayerName name={row.name} role={row.role} /></button>
          <small>{row.position}<span className="on-phone">, {row.parts[0]!.part}{row.parts.length > 1 && ` +${row.parts.length - 1}`}</span></small>
        </th>
        <td><Parts parts={row.parts} /></td>
        <td><span className="amount"><i><i style={{ width: `${(100 * row.gamesLost) / most}%` }} /></i><b>{whole(row.gamesLost)}</b></span></td>
        <td>{money(row.cost)}</td>
      </tr>
      <tr className="fold">
        <td colSpan={4}>
          <div id={id} inert={!open}>
            <ul aria-label={`Injuries of ${row.name}`}>
              {row.injuries.map((injury) => (
                <li key={injury.first + injury.details}>
                  <span className="part"><Mannequin part={injury.part} /><span>{injury.details}{injury.recurring && <> <em>Recurring</em></>}
                    <small>{day(injury.first)}{injury.last !== injury.first && ` to ${day(injury.last)}`}</small></span></span>
                  <b>{games(injury.gamesLost)}</b>
                </li>
              ))}
            </ul>
          </div>
        </td>
      </tr>
    </tbody>
  );
}

export function Roster({ players }: { players: RosterPlayer[] }) {
  const missing = players.filter((row) => row.gamesLost > 0);
  const total = (rows: RosterPlayer[]) => rows.reduce((sum, row) => sum + row.gamesLost, 0);
  const most = Math.max(1, ...missing.map((row) => row.gamesLost));
  return (
    <section className="wide roster" aria-labelledby="players-title">
      <h2 id="players-title">Players missing time</h2>
      {([["Key players", "key_player"], ["Key reserves", "key_reserve"]] as const).map(([title, role]) => {
        const group = players.filter((row) => row.role === role).toSorted((a, b) => b.minutes - a.minutes);
        return (
          <Fragment key={role}>
            <h3>{title} <span>{whole(total(group))} of {whole(total(players))} games missed</span></h3>
            <ul className="key-players" aria-label={title}>
              {group.map((row) => (
                <li key={row.id}>
                  <b><PlayerName name={row.name} role={role} /></b>
                  <small>{row.position}, {oneDecimal(row.minutes)} min per game</small>
                  <strong>{whole(row.gamesLost)} <small>{row.gamesLost === 1 ? "game" : "games"} missed</small></strong>
                  <Parts parts={row.parts} />
                </li>
              ))}
            </ul>
          </Fragment>
        );
      })}
      <h3>Everyone <span>{whole(missing.length)} {missing.length === 1 ? "player" : "players"} missed a game. Pick one for every injury.</span></h3>
      <div className="scroll" tabIndex={0} role="region" aria-label="Everyone who missed a game">
        <table>
          <thead><tr><th scope="col">Player</th><th scope="col">Top injury</th><th scope="col">Games missed</th><th scope="col">Cost</th></tr></thead>
          {missing.map((row) => <Player key={row.id} row={row} most={most} />)}
        </table>
      </div>
      <p className="hint"><a href="#player-sample">See a player's timeline, with Jordan Sample</a></p>
    </section>
  );
}
