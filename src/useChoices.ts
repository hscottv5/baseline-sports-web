// The season and body part the reader has picked. They are kept in the address, as in
// ?season=2024-25&part=Knee, so a link opens on the same numbers.
import { useEffect, useState } from "react";
import { ALL } from "./numbers";
import type { Totals } from "./totals";

export type Choices = { season: string; part: string | null };

/** The site opens on the latest season in the files. */
const latest = (totals: Totals) => totals.about.seasons.at(-1)!;

/** Read the address, and ignore anything that is not in the files. */
export function readChoices(search: string, totals: Totals): Choices {
  const asked = new URLSearchParams(search);
  const season = asked.get("season") ?? "";
  const part = asked.get("part") ?? "";
  return {
    season: [ALL, ...totals.about.seasons].includes(season) ? season : latest(totals),
    part: totals.bodyParts.some((row) => row.body_part === part) ? part : null,
  };
}

export function writeChoices({ season, part }: Choices, totals: Totals): string {
  const picked = new URLSearchParams();
  if (season !== latest(totals)) picked.set("season", season);
  if (part) picked.set("part", part);
  return picked.size > 0 ? `?${picked}` : "";
}

export function useChoices(totals: Totals) {
  const [choices, setChoices] = useState(() => readChoices(window.location.search, totals));
  useEffect(() => {
    try {
      window.history.replaceState(
        null, "", window.location.pathname + writeChoices(choices, totals) + window.location.hash);
    } catch {
      // Some embedded pages may not change their address. Everything else still works.
    }
  }, [choices, totals]);
  return [choices, (change: Partial<Choices>) => setChoices((old) => ({ ...old, ...change }))] as const;
}
