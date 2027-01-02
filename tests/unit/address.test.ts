import { expect, test } from "vitest";
import { ALL } from "../../src/numbers";
import { readChoices, writeChoices } from "../../src/useChoices";
import { readPlace } from "../../src/useView";
import { sample } from "./sample";

test("the site opens on the latest season", () => {
  expect(readChoices("", sample)).toEqual({ season: "2025-26", part: null });
});

test("a link keeps the season and body part", () => {
  for (const choices of [{ season: "2023-24", part: "Knee" }, { season: ALL, part: null }]) {
    expect(readChoices(writeChoices(choices, sample), sample)).toEqual(choices);
  }
});

test("an address that makes no sense is ignored", () => {
  expect(readChoices("?season=1999-00&part=Wing", sample)).toEqual({ season: "2025-26", part: null });
  expect(readPlace("#team-XXX", ["BOS"])).toEqual({ view: "teams", team: null, layer: 1 });
  expect(readPlace("#constructor", ["BOS"]).view).toBe("teams");
});

test("each team and player has an address, and a player remembers the team before", () => {
  expect(readPlace("#team-BOS", ["BOS"])).toEqual({ view: "teams", team: "BOS", layer: 2 });
  expect(readPlace("#player-sample", ["BOS"], "BOS")).toEqual({ view: "teams", team: "BOS", layer: 3 });
});
