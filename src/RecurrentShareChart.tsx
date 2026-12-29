import {
  Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis,
  type TooltipContentProps,
} from "recharts";
import { percent } from "./share";
import type { LeagueSeason } from "./totals";

// The box that appears over a bar, by mouse, touch or the arrow keys.
function Details({ active, payload }: Partial<TooltipContentProps>) {
  const row = payload?.[0]?.payload as LeagueSeason | undefined;
  if (!active || !row || row.recurrent_injury_percent === null) return null;
  return (
    <div className="tooltip">
      <strong>{percent(row.recurrent_injury_percent)}</strong> in {row.season}
      <br />
      {row.recurrent_injuries.toLocaleString("en-US")} of {row.injuries.toLocaleString("en-US")} injuries
    </div>
  );
}

export function RecurrentShareChart({ seasons }: { seasons: LeagueSeason[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart
        data={seasons}
        margin={{ top: 24, right: 0, bottom: 0, left: 0 }}
        title="Share of injuries that are re-aggravations, by season"
      >
        <XAxis dataKey="season" tick={{ fill: "var(--muted)" }} tickLine={false}
          axisLine={{ stroke: "var(--axis)" }} interval={0} />
        {/* Bars start at zero, so their heights can be compared. Each has its number on top, so the
            axis itself is hidden and there are no gridlines. */}
        <YAxis domain={[0, "auto"]} hide />
        <Tooltip content={<Details />} cursor={{ fill: "var(--hover)", stroke: "none" }} isAnimationActive={false} />
        <Bar
          dataKey="recurrent_injury_percent"
          fill="var(--recurrent)"
          maxBarSize={24}
          radius={[4, 4, 0, 0]}
          isAnimationActive={false}
        >
          <LabelList position="top" fill="var(--text)"
            formatter={(value) => (value == null ? "" : percent(Number(value)))} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
