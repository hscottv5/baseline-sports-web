// The bar above the stats: one section for each month, green if the team won more games than it lost.
// Hovering shows the record, and a click opens that month in the calendar.
import type { CalendarMonth } from "../numbers";

export function WinningMonths({ months, onPick }: { months: CalendarMonth[]; onPick: (month: string) => void }) {
  const won = months.filter((month) => month.winning).length;
  return (
    <div className="winning">
      <h2 id="winning-title">Had a winning record in {won}/{months.length} months</h2>
      <ol aria-labelledby="winning-title">
        {months.map(({ name, record, winning }) => (
          <li key={name}>
            <button type="button" className={winning ? "won" : undefined} onClick={() => onPick(name)}>
              <span className="unseen">{name}, {record}: </span>
              <b>{winning ? "W" : "L"}</b>
              <small aria-hidden="true">{name.slice(0, 3)}</small>
              <span className="tip" aria-hidden="true">{record}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
