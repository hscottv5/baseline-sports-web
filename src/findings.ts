// The headline over each section. They are worked out from the numbers, so they are always true of
// the files the site was built with and the season that is picked.
import { ALL, oneDecimal, rank, type PartTotal, type TeamTotal } from "./numbers";
import { teamName } from "./teamNames";

export const when = (season: string) => (season === ALL ? "over five seasons" : `in ${season}`);

export function shareFinding(share: number, season: string) {
  const start = season === ALL ? "" : `In ${season}, `;
  if (share <= 0) return `${start || "So far, "}no NBA injury came back`;
  const words = `1 in ${Math.round(100 / share)} NBA injuries was the same one again`;
  return start ? `${start}about ${words}` : `About ${words}`;
}

// These two are leftovers, not body parts, so they never make a headline.
export const isNamed = (row: PartTotal) => !["Other", "Unspecified"].includes(row.part);

export type PartMeasure = "recurrent" | "share" | "gamesLost" | "gamesEach";

export function partFinding(parts: PartTotal[], measure: PartMeasure) {
  const top = rank(parts.filter(isNamed), (row) => row[measure], (row) => row.part)[0];
  if (!top) return "No injuries to show";
  return {
    recurrent: `${top.part} injuries come back the most`,
    share: `${top.part} injuries are the likeliest to come back`,
    gamesLost: `${top.part} injuries cost the most games`,
    gamesEach: `${top.part} injuries keep players out the longest`,
  }[measure];
}

/** The week by which half of them had come back. */
export const halfwayWeek = (weeks: { week: number; byThen: number }[]) =>
  weeks.find((row) => row.byThen >= 50)?.week ?? 0;

export function monthFinding(months: (number | null)[]) {
  const names = ["October", "November", "December", "January", "February", "March", "April"];
  const top = Math.max(...months.map((value) => value ?? 0));
  if (top <= 0) return "No games were missed";
  return `${names[months.indexOf(top)]} was the worst month, with ${oneDecimal(top)} players out per game`;
}

export function teamFinding(teams: TeamTotal[]) {
  const top = rank(teams, (row) => row.gamesLost, (row) => teamName(row.team))[0];
  return top ? `The ${teamName(top.team)} missed the most games to injury` : "No teams to show";
}

/** 1 -> "1st", 2 -> "2nd", 11 -> "11th" */
export function ordinal(place: number) {
  const ending = { one: "st", two: "nd", few: "rd" } as Record<string, string>;
  return `${place}${ending[new Intl.PluralRules("en", { type: "ordinal" }).select(place)] ?? "th"}`;
}

/** A rank is red in the top 10, orange from 11th to 19th, and green from 20th down. */
export const rankColour = (place: number) => (place <= 10 ? "high" : place < 20 ? "middle" : "low");
