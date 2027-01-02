// Players out per game, October to April: one line that matters, with others in grey to compare.
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps,
} from "recharts";
import { oneDecimal } from "../numbers";

const MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr"];
export type MonthLine = { name: string; values: (number | null)[] };
type Point = { month: string; lines: { name: string; value: number | null }[] };

const write = (value: number | null) => (value === null ? "None" : oneDecimal(value));

function Details({ active, payload }: Partial<TooltipContentProps>) {
  const point = payload?.[0]?.payload as Point | undefined;
  if (!active || !point) return null;
  const [main, ...others] = point.lines;
  return (
    <div className="tooltip">
      <div>{point.month}{others.length > 1 && `, ${main!.name}`}</div>
      <div><strong>{write(main!.value)}</strong> players out per game</div>
      {/* A team is compared with the league, and a season with the other seasons. */}
      {others.map(({ name, value }) => (
        <div key={name}>{write(value)} {others.length > 1 ? `in ${name}` : "league average"}</div>
      ))}
    </div>
  );
}

type Props = { main: MonthLine; others: MonthLine[] };

export function MonthChart({ main, others }: Props) {
  const lines = [main, ...others];
  const points = MONTHS.map((month, i): Point => (
    { month, lines: lines.map(({ name, values }) => ({ name, value: values[i] ?? null })) }));
  return (
    <div>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={points} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}
          title={`Players out per game by month: ${main.name}`}>
          <CartesianGrid vertical={false} stroke="var(--grid)" />
          <XAxis dataKey="month" padding={{ left: 12, right: 12 }} tick={{ fill: "var(--muted)" }} tickLine={false} axisLine={{ stroke: "var(--axis)" }} />
          <YAxis width={28} domain={[0, (top: number) => Math.max(1, Math.ceil(top))]} allowDecimals={false}
            tick={{ fill: "var(--muted)" }} tickLine={false} axisLine={false} />
          <Tooltip content={<Details />} cursor={{ stroke: "var(--axis)" }} isAnimationActive={false} />
          {/* The main line is drawn last, so it is on top. */}
          {others.map((line, i) => (
            <Line key={line.name} dataKey={(point: Point) => point.lines[i + 1]!.value} type="linear" stroke="var(--quiet)"
              strokeWidth={others.length === 1 ? 3 : 2} dot={false} activeDot={false} isAnimationActive={false} />
          ))}
          <Line dataKey={(point: Point) => point.lines[0]!.value} type="linear" stroke="var(--text)" strokeWidth={3}
            isAnimationActive={false} dot={{ r: 4, fill: "var(--text)", stroke: "var(--surface)", strokeWidth: 2 }} />
        </LineChart>
      </ResponsiveContainer>
      <ul className="key" aria-label="Lines">
        <li className="new">{main.name}</li>
        <li className="illness">{others.length === 1 ? others[0]!.name : "Other seasons"}</li>
      </ul>
      <details>
        <summary>Show the numbers as a table</summary>
        <div className="scroll" tabIndex={0} role="region" aria-label="Players out per game by month">
          <table>
            <thead><tr><th scope="col">Month</th>{lines.map(({ name }) => <th key={name} scope="col">{name}</th>)}</tr></thead>
            <tbody>
              {points.map((point) => (
                <tr key={point.month}><th scope="row">{point.month}</th>{point.lines.map(({ name, value }) => <td key={name}>{write(value)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
