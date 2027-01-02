import { useState } from "react";
import { partFinding, when, type PartMeasure } from "../findings";
import { oneDecimal, partTotals, percent, rank, whole } from "../numbers";
import { BarList } from "../charts/BarList";
import { SeasonBars } from "../charts/SeasonBars";
import type { BodyPartSeason } from "../totals";

// What the bars can show, with how to write each number.
const MEASURES: Record<PartMeasure, { label: string; write: (value: number) => string }> = {
  recurrent: { label: "Recurring injuries", write: whole },
  share: { label: "Recurring rate", write: percent },
  gamesLost: { label: "Games missed", write: whole },
  gamesEach: { label: "Games per injury", write: oneDecimal },
};
const SHORT = 8;

type Props = {
  rows: BodyPartSeason[]; seasons: string[]; season: string; part: string | null;
  onSeason: (season: string) => void; onPart: (part: string) => void;
};

export function BodyParts({ rows, seasons, season, part, onSeason, onPart }: Props) {
  const [measure, setMeasure] = useState<PartMeasure>("recurrent");
  const [showAll, setShowAll] = useState(false);
  const ranked = rank(partTotals(rows, season), (row) => row[measure], (row) => row.part);
  const { label, write } = MEASURES[measure];

  // The detail is about the picked body part, or the first one until something is picked.
  const open = ranked.find((row) => row.part === part) ?? ranked[0];
  const shown = ranked.filter((row, i) => showAll || i < SHORT || row === open);

  return (
    <section className="wide" aria-labelledby="parts-title">
      <h1 id="parts-title">{partFinding(ranked, measure)} {when(season)}</h1>
      <div className="toggle" role="group" aria-label="Rank body parts by">
        {Object.entries(MEASURES).map(([key, { label }]) => (
          <button key={key} type="button" aria-pressed={measure === key} onClick={() => setMeasure(key as PartMeasure)}>
            {label}
          </button>
        ))}
      </div>
      <div className="split">
        <div>
          <BarList
            label={`Body parts by ${label.toLowerCase()}`}
            recurrent={measure === "recurrent" || measure === "share"}
            rows={shown.map((row) => ({ key: row.part, name: row.part, value: row[measure], text: write(row[measure]) }))}
            onPick={onPart}
            picked={open?.part}
          />
          <button type="button" className="more" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show fewer" : `Show all ${ranked.length}`}
          </button>
        </div>
        {open && (
          <aside className={`panel${measure === "recurrent" || measure === "share" ? " came-back" : ""}`} aria-label={`${open.part} in detail`}>
            <h2>{open.part}</h2>
            <dl>
              <div><dt>Injuries</dt><dd>{whole(open.injuries)}</dd></div>
              <div><dt>Recurring</dt><dd>{whole(open.recurrent)}</dd></div>
              <div><dt>Games missed</dt><dd>{whole(open.gamesLost)}</dd></div>
              <div><dt>Games per injury</dt><dd>{oneDecimal(open.gamesEach)}</dd></div>
            </dl>
            <h3>{label} by season</h3>
            <SeasonBars
              label={`${open.part}: ${label.toLowerCase()} by season`}
              bars={seasons.map((name) => {
                const value = partTotals(rows, name).find((row) => row.part === open.part)?.[measure] ?? 0;
                return { season: name, value, text: write(value) };
              })}
              picked={season}
              onPick={onSeason}
            />
          </aside>
        )}
      </div>
    </section>
  );
}
