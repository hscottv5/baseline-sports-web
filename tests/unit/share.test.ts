import { expect, test } from "vitest";
import seasons from "../../sample/league-seasons.json";
import { describeShare } from "../../src/share";

// One season with this share. The other fields do not matter here.
const row = (season: string, share: number | null) =>
  ({ ...seasons[0]!, season, recurrent_injury_percent: share });

test.each([
  ["up", [10, 12.34], "12.3% in 2022-23, up from 10.0% in 2021-22"],
  ["down", [12, 9], "9.0% in 2022-23, down from 12.0% in 2021-22"],
  ["the same", [12, 12], "12.0% in 2022-23, the same as in 2021-22"],
  ["a season without injuries is skipped", [null, 9], "9.0% in 2022-23"],
  ["no numbers at all", [null, null], null],
])("the words above the chart: %s", (_, [before, now], words) => {
  expect(describeShare([row("2021-22", before!), row("2022-23", now!)])).toBe(words);
});
