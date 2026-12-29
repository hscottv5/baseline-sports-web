// The words above the first chart. They are worked out from the numbers, so they are always true of
// the files the site was built with.
import type { LeagueSeason } from "./totals";

export const percent = (value: number) => `${value.toFixed(1)}%`;

/** "19.8% in 2025-26, up from 18.0% in 2021-22", or null if no season has a share. */
export function describeShare(seasons: LeagueSeason[]): string | null {
  const known = seasons.filter((row) => row.recurrent_injury_percent !== null);
  const first = known[0];
  const last = known.at(-1);
  if (!first || !last) return null;

  const [before, now] = [first.recurrent_injury_percent!, last.recurrent_injury_percent!];
  const latest = `${percent(now)} in ${last.season}`;
  if (first === last) return latest;
  if (now === before) return `${latest}, the same as in ${first.season}`;
  return `${latest}, ${now > before ? "up" : "down"} from ${percent(before)} in ${first.season}`;
}
