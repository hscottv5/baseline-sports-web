// One bar for each season. Each is a button that picks its season for the whole page, and picking
// it again goes back to all of them.
import { ALL } from "../numbers";

type Props = {
  label: string;
  bars: { season: string; value: number; text: string }[];
  picked: string;
  onPick: (season: string) => void;
};

export function SeasonBars({ label, bars, picked, onPick }: Props) {
  const top = Math.max(...bars.map((bar) => bar.value), 0.001);
  return (
    <div className="season-bars" role="group" aria-label={label}>
      {bars.map(({ season, value, text }) => (
        <button
          key={season}
          type="button"
          aria-pressed={picked === season}
          className={picked === ALL || picked === season ? "" : "faded"}
          onClick={() => onPick(picked === season ? ALL : season)}
        >
          <b>{text}</b>
          <i style={{ height: `${(100 * value) / top}%` }} />
          <span>{season}</span>
        </button>
      ))}
    </div>
  );
}
