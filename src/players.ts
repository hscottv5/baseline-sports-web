// A made-up player, to show what a timeline looks like.
export type PlayerInjury = {
  id: string; season: string; first: string; last: string; side: string; part: string;
  details: string; gamesLost: number; parent: string | null; illness: boolean;
};

const injury = (
  season: string, first: string, last: string, side: string, part: string, type: string,
  gamesLost: number, parent: string | null = null,
): PlayerInjury => ({
  id: first, season, first, last, side, part, gamesLost, parent, illness: part === "Illness",
  details: [side, part, type].filter(Boolean).join(" "),
});

export const SAMPLE_PLAYER = {
  name: "Jordan Sample",
  position: "Guard",
  injuries: [
    injury("2021-22", "2021-11-08", "2021-11-24", "Left", "Ankle", "Sprain", 7),
    injury("2021-22", "2022-01-12", "2022-01-16", "", "Illness", "", 2),
    injury("2021-22", "2022-02-27", "2022-03-09", "Left", "Ankle", "Soreness", 4, "2021-11-08"),
    injury("2022-23", "2022-12-02", "2022-12-10", "Right", "Hand", "Contusion", 3),
    injury("2023-24", "2023-10-29", "2023-11-22", "Right", "Hamstring", "Strain", 11),
    injury("2023-24", "2023-12-28", "2024-01-15", "Right", "Hamstring", "Tightness", 8, "2023-10-29"),
    injury("2023-24", "2024-01-08", "2024-01-20", "Left", "Knee", "Soreness", 1),
    injury("2023-24", "2024-03-05", "2024-03-30", "Right", "Hamstring", "Strain", 12, "2023-10-29"),
    injury("2024-25", "2024-11-14", "2024-11-18", "", "Illness", "", 1),
    injury("2024-25", "2025-02-20", "2025-04-13", "Left", "Knee", "Surgery", 25),
    injury("2025-26", "2025-10-22", "2025-11-19", "Left", "Knee", "Injury Management", 6),
    injury("2025-26", "2026-01-06", "2026-01-17", "Left", "Knee", "Soreness", 5, "2025-10-22"),
  ],
};

const DAY = 86_400_000;
/** Where a date falls between October 1 and April 30 of its season, from 0 to 100. */
export function place(date: string, season: string) {
  const start = Date.parse(`${season.slice(0, 4)}-10-01`);
  const end = Date.parse(`${Number(season.slice(0, 4)) + 1}-04-30`);
  return (100 * (Date.parse(date) - start)) / (end - start + DAY);
}

/**
 * Give each injury a line of its own to sit on, counted from 0. An injury and the times it came back
 * share a line, so they can be joined up. Two injuries at once never overlap.
 */
export function lanes(injuries: PlayerInjury[]): Map<string, number> {
  const families = [...Map.groupBy(injuries, (row) => row.parent ?? row.id).values()];
  const ends: string[] = [];
  const result = new Map<string, number>();
  for (const family of families) {
    const free = ends.findIndex((end) => end < family[0]!.first);
    const lane = free === -1 ? ends.length : free;
    ends[lane] = family.at(-1)!.last;
    for (const row of family) result.set(row.id, lane);
  }
  return result;
}
