import { expect, test } from "vitest";

// A Mac treats Menu.tsx and menu.ts as the same name, so an import can load the wrong one and leave
// the page empty. Linux, where the checks on GitHub run, keeps them apart and never shows the problem.
test("no two files differ only by capital letters or ending", () => {
  const names = Object.keys(import.meta.glob("../../src/**/*.{ts,tsx}")).map((path) =>
    path.replace(/\.tsx?$/, "").toLowerCase(),
  );
  expect(names.length).toBeGreaterThan(0);
  expect(names.filter((name, place) => names.indexOf(name) !== place)).toEqual([]);
});
