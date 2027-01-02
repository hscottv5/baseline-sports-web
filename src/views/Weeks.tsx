import { useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, type BarShapeProps, Rectangle, type TooltipContentProps } from "recharts";
import { halfwayWeek, when } from "../findings";
import { weekTotals, whole } from "../numbers";
import type { RecurrenceGap } from "../totals";

type Week = ReturnType<typeof weekTotals>[number];
const weeksWord = (weeks: number) => `${weeks} ${weeks === 1 ? "week" : "weeks"}`;

function Details({ active, payload }: Partial<TooltipContentProps>) {
  const row = payload?.[0]?.payload as Week | undefined;
  if (!active || !row) return null;
  return (
    <div className="tooltip">
      <strong>{whole(row.count)}</strong> came back in week {row.week}
      <br />
      {Math.round(row.byThen)}% were back by then
    </div>
  );
}

export function Weeks({ rows, season }: { rows: RecurrenceGap[]; season: string }) {
  const weeks = weekTotals(rows, season);
  const half = halfwayWeek(weeks);
  // The slider starts at the halfway week and returns there when another season is picked.
  const [moved, setMoved] = useState<{ season: string; week: number } | null>(null);
  const week = moved?.season === season ? moved.week : half;
  const byThen = Math.round(weeks[week - 1]?.byThen ?? 0);

  return (
    <section className="wide" aria-labelledby="weeks-title">
      <h2 id="weeks-title">Return time {when(season)}</h2>
      <div className="slider">
        <label htmlFor="week">Weeks</label>
        <input id="week" type="range" min={1} max={Math.max(weeks.length, 1)} value={week}
          aria-valuetext={`${weeksWord(week)}: ${byThen}% had come back`}
          onChange={(event) => setMoved({ season, week: Number(event.target.value) })} />
        <output htmlFor="week"><b>{byThen}%</b> had come back within {weeksWord(week)}</output>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={weeks} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap={2}
          title="Injuries that came back, by weeks since they were last listed">
          <XAxis dataKey="week" tick={{ fill: "var(--muted)" }} tickLine={false} axisLine={{ stroke: "var(--axis)" }} />
          <YAxis width={36} allowDecimals={false} tick={{ fill: "var(--muted)" }} tickLine={false} axisLine={false} />
          <Tooltip content={<Details />} cursor={{ fill: "var(--hover)", stroke: "none" }} isAnimationActive={false} />
          <Bar dataKey="count" maxBarSize={32} isAnimationActive={false}
            shape={(bar: BarShapeProps) => (
              <Rectangle {...bar} radius={[4, 4, 0, 0]}
                fill={(bar.payload as Week).week <= week ? "var(--recurrent)" : "var(--quiet)"} />
            )} />
        </BarChart>
      </ResponsiveContainer>
      <details>
        <summary>Show the numbers as a table</summary>
        <table>
          <thead><tr><th scope="col">Weeks later</th><th scope="col">Came back</th><th scope="col">Back by then</th></tr></thead>
          <tbody>
            {weeks.map((row) => (
              <tr key={row.week}><th scope="row">{row.week}</th><td>{whole(row.count)}</td><td>{Math.round(row.byThen)}%</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
