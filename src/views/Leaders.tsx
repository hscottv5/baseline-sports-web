// Three short rankings. Each row opens the view about it.
import { isNamed, when } from "../findings";
import { rank, whole, type PartTotal, type TeamTotal } from "../numbers";
import { teamName } from "../teamNames";

type Row = { key: string; name: string; value: string };
type ListProps = { title: string; unit: string; rows: Row[]; onOpen: (key: string) => void };

function List({ title, unit, rows, onOpen }: ListProps) {
  return (
    <div>
      <h3>{title}</h3>
      <p className="unit">{unit}</p>
      <ol>
        {rows.map(({ key, name, value }) => (
          <li key={key}>
            <button type="button" onClick={() => onOpen(key)}>
              <span>{name}</span> <b>{value}</b>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

type Props = {
  parts: PartTotal[]; teams: TeamTotal[]; season: string;
  onPart: (part: string) => void; onTeam: (team: string) => void;
};

export function Leaders({ parts, teams, season, onPart, onTeam }: Props) {
  const top = <T,>(rows: T[], value: (row: T) => number, name: (row: T) => string) =>
    rank(rows, value, name).slice(0, 5);
  const part = (row: PartTotal) => row.part;
  return (
    <section className="wide" aria-labelledby="leaders-title">
      <h2 id="leaders-title">League leaders {when(season)}</h2>
      <div className="leaders">
        <List title="Recurring injuries" unit="By body part" onOpen={onPart}
          rows={top(parts.filter(isNamed), (row) => row.recurrent, part).map((row) => (
            { key: row.part, name: row.part, value: whole(row.recurrent) }))} />
        <List title="Games missed" unit="By body part" onOpen={onPart}
          rows={top(parts.filter(isNamed), (row) => row.gamesLost, part).map((row) => (
            { key: row.part, name: row.part, value: whole(row.gamesLost) }))} />
        <List title="Games missed" unit="By team" onOpen={onTeam}
          rows={top(teams, (row) => row.gamesLost, (row) => teamName(row.team)).map((row) => (
            { key: row.team, name: teamName(row.team), value: whole(row.gamesLost) }))} />
      </div>
    </section>
  );
}
