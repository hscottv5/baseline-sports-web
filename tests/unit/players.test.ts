import { expect, test } from "vitest";
import { lanes, place, SAMPLE_PLAYER } from "../../src/players";

const { injuries } = SAMPLE_PLAYER;

test("every injury that came back points to an earlier one like it that season", () => {
  for (const row of injuries.filter((row) => row.parent)) {
    const first = injuries.find((old) => old.id === row.parent)!;
    expect([first.part, first.side, first.season, first.parent]).toEqual([row.part, row.side, row.season, null]);
    expect(first.last < row.first).toBe(true);
  }
});

test("dates sit in order between October and April", () => {
  expect(place("2025-10-01", "2025-26")).toBe(0);
  expect(place("2026-01-15", "2025-26")).toBeCloseTo(50, 0);
  expect(place("2026-04-30", "2025-26")).toBeLessThan(100);
});

test("two injuries at once get their own lines, and an injury that came back shares one", () => {
  const lane = lanes(injuries.filter((row) => row.season === "2023-24"));
  expect(lane.get("2023-12-28")).toBe(lane.get("2023-10-29"));
  expect(lane.get("2024-01-08")).not.toBe(lane.get("2023-10-29"));
});
