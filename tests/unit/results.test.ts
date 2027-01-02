import { expect, test } from "vitest";
import { ALL } from "../../src/numbers";
import { describeResult } from "../../src/results";
import type { TeamResult } from "../../src/totals";
import { sample } from "./sample";

const rows: TeamResult[] = [
  { season: "2024-25", team: "BOS", wins: 50, losses: 32, postseason: "champion" },
  { season: "2025-26", team: "BOS", wins: 40, losses: 42, postseason: "play_in" }];

test("a season has a record and an ending", () => {
  expect(describeResult(rows, "BOS", "2024-25")).toMatchObject({ record: "50-32", long: "Won the championship" });
  expect(describeResult(rows, "BOS", "2025-26").long).toBe("Missed the playoffs, out in the play-in");
});

test("losing in the play-in does not count as making the playoffs", () => {
  expect(describeResult(rows, "BOS", ALL)).toMatchObject({ record: "90-74", long: "Made the playoffs in 1 of 2 seasons" });
});

test("the months of a season add up to its record", () => {
  for (const row of sample.teamResults) {
    const months = sample.teamMonths.filter((month) => month.team === row.team && month.season === row.season);
    const total = (key: "wins" | "losses") => months.reduce((sum, month) => sum + month[key], 0);
    expect([total("wins"), total("losses")]).toEqual([row.wins, row.losses]);
  }
});

test.each(sample.about.seasons)("the results of %s hold together", (season) => {
  const all = sample.teamResults.filter((row) => row.season === season);
  const ended = (how: string) => all.filter((row) => row.postseason === how).length;
  expect(all.reduce((sum, row) => sum + row.wins - row.losses, 0)).toBe(0);
  expect(["champion", "finals", "conference_finals", "conference_semifinals", "first_round", "play_in", "missed"].map(ended))
    .toEqual([1, 1, 2, 4, 8, 4, 10]);
});
