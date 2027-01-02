import { expect, test } from "vitest";
import { monthFinding, ordinal, partFinding, shareFinding } from "../../src/findings";
import { ALL, type PartTotal } from "../../src/numbers";

test("the share is written as one in so many", () => {
  expect(shareFinding(19.6, ALL)).toBe("About 1 in 5 NBA injuries was the same one again");
  expect(shareFinding(15.8, "2021-22")).toBe("In 2021-22, about 1 in 6 NBA injuries was the same one again");
  expect(shareFinding(0, "2021-22")).toBe("In 2021-22, no NBA injury came back");
});

test("leftovers such as Other are never the headline", () => {
  const row = (part: string, recurrent: number): PartTotal => (
    { part, recurrent, injuries: 9, share: 0, gamesLost: 0, gamesEach: 0 });
  expect(partFinding([row("Other", 9), row("Knee", 5), row("Ankle", 2)], "recurrent"))
    .toBe("Knee injuries come back the most");
});

test("the worst month is named", () => {
  expect(monthFinding([1, 2, null, 3.14, 0, 0, 0])).toBe("January was the worst month, with 3.1 players out per game");
  expect(monthFinding([null, 0])).toBe("No games were missed");
});

test("places are written as people say them", () => {
  expect([1, 2, 3, 4, 11, 22, 30].map(ordinal)).toEqual(["1st", "2nd", "3rd", "4th", "11th", "22nd", "30th"]);
});
