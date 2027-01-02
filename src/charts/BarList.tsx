// A ranking with a bar in each row. The rows can be links, buttons or plain.
import type { CSSProperties, ReactNode } from "react";

// under is a second, smaller line below the name. place is written in front of it. apart leaves
// a gap above the row, for one that does not follow on from the row before it,
// and says if its bar is red (high) or green (low). strip has two colours for a small mark by the name.
export type BarRow = { key: string; name: string; under?: string; place?: number; apart?: "high" | "low"; value: number; text: string; strip?: CSSProperties };
type Props = {
  label: string;
  rows: BarRow[];
  recurrent?: boolean;
  /** Turns a row into a link to this address. */
  link?: (key: string) => string;
  /** Turns a row into a button. */
  onPick?: (key: string) => void;
  picked?: string;
  /** The one row to point out, in deep red. */
  highlighted?: string;
  /** A line down the bars at this value, with its label on top. */
  line?: { value: number; text: string };
};

export function BarList({ label, rows, recurrent = false, link, onPick, picked, highlighted, line }: Props) {
  const top = Math.max(...rows.map((row) => row.value), 0.001);
  const wrap = (key: string, inside: ReactNode) => {
    if (link) return <a href={link(key)}>{inside}</a>;
    if (onPick) return <button type="button" aria-pressed={key === picked} onClick={() => onPick(key)}>{inside}</button>;
    return <div>{inside}</div>;
  };
  const lineAt = line && { left: `${(100 * line.value) / top}%` };
  const list = (
    <ol className={["bars", recurrent && "recurrent", rows[0]?.place && "placed"].filter(Boolean).join(" ")} aria-label={label}>
      {rows.map(({ key, name, under, place, apart, value, text, strip }) => (
        <li key={key} className={[key === highlighted && "highlighted", apart && `apart ${apart}`].filter(Boolean).join(" ") || undefined}>
          {wrap(key, (
            <>
              {place && <em>{place}</em>}
              <span className={strip && "striped"} style={strip}>{name}{under && <small>{under}</small>}</span>
              <i><i style={{ width: `${(100 * value) / top}%` }} />{lineAt && <s style={lineAt} />}</i>
              <b>{text}</b>
            </>
          ))}
        </li>
      ))}
    </ol>
  );
  // The label uses the same columns as the rows, so that it sits right above the line.
  return line ? <><p className="line-label"><span><b style={lineAt}>{line.text}</b></span></p>{list}</> : list;
}
