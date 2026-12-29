import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { checkTotals } from "../../src/checkTotals";

const sample = join(import.meta.dirname, "../../sample");
let folder: string;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "totals-"));
  cpSync(sample, folder, { recursive: true });
});
afterEach(() => rmSync(folder, { recursive: true }));

// Change the first row of the season totals.
function change(edit: (row: Record<string, unknown>) => void) {
  const file = join(folder, "league-seasons.json");
  const rows = JSON.parse(readFileSync(file, "utf8"));
  edit(rows[0]);
  writeFileSync(file, JSON.stringify(rows));
}

test("the sample files pass", () => checkTotals(folder));

test("the files in this repo are made up", () => {
  expect(JSON.parse(readFileSync(join(sample, "about.json"), "utf8")).made_up).toBe(true);
});

test("an extra field stops the build", () => {
  change((row) => { row.player_name = "Alex Sample"; });
  expect(() => checkTotals(folder)).toThrow(/league-seasons\.json[^]*player_name/);
});

test("a missing field stops the build", () => {
  change((row) => { delete row.injuries; });
  expect(() => checkTotals(folder)).toThrow(/injuries/);
});

test("a file the site does not expect stops the build", () => {
  writeFileSync(join(folder, "player-1.json"), "{}");
  expect(() => checkTotals(folder)).toThrow(/player-1\.json/);
});

test("a missing file says what to run", () => {
  rmSync(join(folder, "teams.json"));
  expect(() => checkTotals(folder)).toThrow(/teams\.json.*baseline export/);
});
