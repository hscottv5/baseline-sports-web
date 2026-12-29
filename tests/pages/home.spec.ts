import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import seasons from "../../sample/league-seasons.json" with { type: "json" };

const share = (row: (typeof seasons)[number]) => `${row.recurrent_injury_percent.toFixed(1)}%`;

test.beforeEach(({ page }) => page.goto("/"));

test("the chart shows the numbers in the file", async ({ page }) => {
  const chart = page.getByRole("figure", { name: "Share of injuries that are re-aggravations" });
  await expect(chart.locator(".recharts-label-list text")).toHaveText(seasons.map(share));
  await expect(chart.locator(".recharts-xAxis-tick-labels text")).toHaveText(seasons.map((row) => row.season));
  // The bars are drawn to scale: the tallest one belongs to the highest share.
  const heights = await chart.locator(".recharts-bar-rectangle path").evaluateAll(
    (bars) => bars.map((bar) => bar.getBoundingClientRect().height));
  const shares = seasons.map((row) => row.recurrent_injury_percent);
  for (const [i, height] of heights.entries()) {
    expect(height / heights[0]!).toBeCloseTo(shares[i]! / shares[0]!, 1);
  }
});

test("the table has every number in the chart", async ({ page }) => {
  await page.getByText("Show the numbers as a table").click();
  const rows = page.getByRole("table").locator("tbody tr");
  await expect(rows).toHaveCount(seasons.length);
  for (const [i, row] of seasons.entries()) {
    await expect(rows.nth(i).locator("th, td")).toHaveText(
      [row.season, String(row.injuries), String(row.recurrent_injuries), share(row)]);
  }
});

test("pointing at a bar shows the counts behind it", async ({ page }) => {
  await page.locator(".recharts-bar-rectangle").first().hover();
  const first = seasons[0]!;
  await expect(page.locator(".tooltip")).toContainText(
    `${first.recurrent_injuries} of ${first.injuries} injuries`);
});

test("the arrow keys move from bar to bar", async ({ page }) => {
  await page.locator(".recharts-surface").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".tooltip")).toContainText(seasons[1]!.season);
});

test("made-up numbers are labelled, and the sources are credited", async ({ page }) => {
  await expect(page.getByRole("complementary")).toContainText("made up");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: "NBA.com" })).toBeVisible();
  await expect(footer.getByRole("link", { name: "SportsDataverse" })).toBeVisible();
  await expect(footer).toContainText("not affiliated with or endorsed by the NBA");
});

test("the page does not scroll sideways", async ({ page }) => {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra).toBe(0);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`there are no accessibility problems in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.getByText("Show the numbers as a table").click();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.html)])).toEqual([]);
  });
}
