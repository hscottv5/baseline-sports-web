// The four stats at the top of a team's page. Each is a button that slides its own details open.
import { type ReactNode, useRef, useState } from "react";
import { BarList } from "../charts/BarList";
import { Mannequin } from "../charts/Mannequin";
import { Slide, type Panel } from "../charts/Slide";
import { ordinal, rankColour } from "../findings";
import { oneDecimal, whole, type TeamStat, type TeamStats } from "../numbers";
import { teamName } from "../teamNames";

type Column = { title: string; cell: (i: number) => ReactNode };
type ViewProps = {
  stat: TeamStat; team: string;
  /** The heading and the columns of the table on the right. The first column names the row. */
  table: string; first: string; rows: ReactNode[]; columns: Column[];
  /** The last of the three numbers at the bottom. */
  extra: { title: string; value: string };
};

/** Every view has the same parts: the top ten teams, a table, and three numbers. */
function View({ stat, team, table, first, rows, columns, extra }: ViewProps) {
  // Outside the top ten, the team gets its own row below it.
  const inTop = stat.top.some((row) => row.team === team);
  const colour = stat.mine.value >= stat.league ? "high" : "low";
  return (
    <>
      <div className="month-middle">
        <div className="month-top">
          <h3><strong className={rankColour(stat.mine.place)}>{ordinal(stat.mine.place)}</strong> {stat.top.length < 10 ? "Top teams" : "Top 10 teams"}</h3>
          <div className="chart-card">
            <BarList
              label={`Top 10 teams by ${stat.name.toLowerCase()}`} highlighted={team}
              line={{ value: stat.league, text: oneDecimal(stat.league) }} link={(key) => `#team-${key}`}
              rows={(inTop ? stat.top : [...stat.top, stat.mine]).map((row) => ({
                key: row.team, name: teamName(row.team), place: row.place, value: row.value, text: whole(row.value),
                apart: !inTop && row === stat.mine ? colour : undefined,
              }))}
            />
          </div>
        </div>
        <div className="month-injuries">
          <h3>{table}</h3>
          <div className="rows" tabIndex={0} role="region" aria-label={`${stat.name}, ${table.toLowerCase()}`}>
            <table>
              <thead><tr><th scope="col">{first}</th>{columns.map(({ title }) => <th key={title} scope="col">{title}</th>)}</tr></thead>
              <tbody>
                {rows.map((name, i) => (
                  <tr key={i}><td><span>{name}</span></td>{columns.map(({ title, cell }) => <td key={title}>{cell(i)}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <dl>
        <div><dt>{stat.name}</dt><dd className={colour}>{whole(stat.mine.value)}</dd></div>
        <div><dt>League average</dt><dd className="average">{oneDecimal(stat.league)}</dd></div>
        <div><dt>{extra.title}</dt><dd>{extra.value}</dd></div>
      </dl>
    </>
  );
}

const part = (name: string) => <><Mannequin part={name} />{name}</>;

type Cost = { value: string; place: number; body: ReactNode };

/** The buttons, and the details that slide open somewhere below them. */
export function useStats(stats: TeamStats, team: string, cost: Cost) {
  const { gamesLost, injuries, topMonths, months } = stats;
  // Only the body parts with something to show in that view, the highest first.
  const by = (value: (row: TeamStats["parts"][number]) => number) =>
    stats.parts.filter((row) => value(row) > 0).toSorted((a, b) => value(b) - value(a) || a.part.localeCompare(b.part));
  const worst = months.toSorted((a, b) => a.place - b.place || b.gamesLost - a.gamesLost)[0];
  const missed = by((row) => row.gamesLost), hurt = by((row) => row.injuries);

  const views: { name: string; place: number; value: ReactNode; body: () => ReactNode }[] = [
    { name: "Cost of games missed", place: cost.place, value: <span className="high">{cost.value}</span>, body: () => cost.body },
    {
      name: gamesLost.name, place: gamesLost.mine.place, value: whole(gamesLost.mine.value),
      body: () => (
        <View stat={gamesLost} team={team} table="By body area" first="Injury" rows={missed.map((row) => part(row.part))}
          columns={[{ title: "Games missed", cell: (i) => whole(missed[i]!.gamesLost) }]}
          extra={{ title: "Players out per game", value: oneDecimal(stats.outPerGame) }} />
      ),
    },
    {
      name: injuries.name, place: injuries.mine.place, value: whole(injuries.mine.value),
      body: () => (
        <View stat={injuries} team={team} table="By body area" first="Injury" rows={hurt.map((row) => part(row.part))}
          columns={[
            { title: "Injuries", cell: (i) => whole(hurt[i]!.injuries) },
            { title: "Games per injury", cell: (i) => oneDecimal(hurt[i]!.gamesEach) },
          ]}
          extra={{ title: "Games per injury", value: oneDecimal(injuries.mine.value ? gamesLost.mine.value / injuries.mine.value : 0) }} />
      ),
    },
    {
      name: topMonths.name, place: topMonths.mine.place, value: <>{topMonths.mine.value} <small>of {months.length}</small></>,
      body: () => (
        <View stat={topMonths} team={team} table="By month" first="Month" rows={months.map((row) => row.title)}
          columns={[
            { title: "Games missed", cell: (i) => whole(months[i]!.gamesLost) },
            { title: "Rank", cell: (i) => <span className={rankColour(months[i]!.place)}>{ordinal(months[i]!.place)}</span> },
          ]}
          extra={{ title: "Worst month", value: worst?.title ?? "None" }} />
      ),
    },
  ];

  const [open, setOpen] = useState("");
  // One place for all of them, because they are in one row.
  const [panel, setPanel] = useState<Panel | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const find = (item: string) => views.findIndex(({ name }) => name === item);
  const pick = (item: string) => {
    if (open === item) return setOpen("");
    setOpen(item);
    if (!open) {
      // If it is still sliding shut, it turns back, with the new stat in it.
      return setPanel((now) => (now ? { id: now.id, item } : { id: 1, item }));
    }
    const height = box.current!.querySelector<HTMLElement>(".slide.open")?.offsetHeight;
    setPanel({ id: panel!.id, item, leaving: open, from: find(item) > find(open) ? "right" : "left", height });
  };

  return {
    ovals: (
      <div className="figures ovals" role="group" aria-label="Stats">
        {views.map(({ name, value, place }) => (
          <button key={name} type="button" aria-expanded={open === name} onClick={() => pick(name)}>
            <span className="label">{name}</span>{" "}
            <span className="ranked">
              <b className="value">{value}</b>{" "}
              <small className={`rank ${rankColour(place)}`}>{ordinal(place)}</small>
            </span>
          </button>
        ))}
      </div>
    ),
    details: (
      <div className="stat-details" ref={box}>
        {panel && (
          <Slide key={panel.id} panel={panel} open={open === panel.item} onShut={() => setPanel(null)}
            onLeft={() => setPanel((now) => now && { ...now, leaving: undefined })}
            show={(item) => {
              const view = views[find(item)];
              return view && { title: view.name, body: view.body() };
            }} />
        )}
      </div>
    ),
  };
}
