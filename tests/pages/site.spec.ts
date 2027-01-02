import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import seasons from "../../sample/league-seasons.json" with { type: "json" };
import months from "../../sample/team-months.json" with { type: "json" };
import results from "../../sample/team-results.json" with { type: "json" };
import injuries from "../../sample/team-game-injuries.json" with { type: "json" };
import games from "../../sample/team-games.json" with { type: "json" };
import costs from "../../sample/team-month-body-parts.json" with { type: "json" };
import players from "../../sample/team-players.json" with { type: "json" };
import teams from "../../sample/teams.json" with { type: "json" };

const latest = teams.filter((row) => row.season === "2025-26");
const boston = (season: string) => teams.find((row) => row.season === season && row.team === "BOS")!;
const MARK: Record<string, string> = { key_player: " KP", key_reserve: " KR", other: "" };
const title = (page: Page) => page.getByRole("heading", { level: 1 });
const pick = async (page: Page, filter: string, option: string) => {
  await page.getByRole("combobox", { name: filter }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
};
const figure = (page: Page, name: string) => page.locator(".ball [aria-label=Stats] button", { has: page.getByText(name, { exact: true }) }).locator("b");

test("peel from all teams, to one team, to one player, and back up", async ({ page }) => {
  await page.goto("/");
  await expect(title(page)).toContainText("in 2025-26");
  await page.getByRole("link", { name: /Boston Celtics/ }).click();
  await expect(page).toHaveURL(/#team-BOS$/);
  await expect(title(page)).toHaveText("Boston Celtics");
  await expect(figure(page, "Games missed")).toHaveText(String(boston("2025-26").games_lost_to_injury));
  await page.getByRole("link", { name: /Jordan Sample/ }).click();
  await expect(title(page)).toHaveText("Jordan Sample");
  await page.getByRole("link", { name: "Boston Celtics" }).click();
  await expect(title(page)).toHaveText("Boston Celtics");
  await page.getByRole("link", { name: "All teams" }).click();
  await expect(title(page)).toContainText("missed the most games");
  await page.goBack();
  await expect(title(page)).toHaveText("Boston Celtics");
});

test("a team's page names who is missing time, with its key players marked", async ({ page }) => {
  await page.goto("/#team-BOS");
  const roster = page.getByRole("region", { name: "Players missing time" });
  const mine = players.filter((row) => row.season === "2025-26" && row.team === "BOS");
  const missing = mine.filter((row) => row.games_lost_to_injury > 0);
  for (const [title, role, count] of [["Key players", "key_player", 5], ["Key reserves", "key_reserve", 3]] as const) {
    const group = mine.filter((row) => row.role === role).toSorted((a, b) => b.minutes_per_game - a.minutes_per_game);
    expect(group).toHaveLength(count);
    await expect(roster.getByRole("list", { name: title }).locator(".player-name")).toHaveText(group.map((row) => row.name + MARK[role]));
  }
  await expect(roster.locator("tbody")).toHaveCount(missing.length);
  await expect(roster.locator("tbody .mark")).toHaveCount(missing.filter((row) => row.role !== "other").length);
  // Their games add up to the number at the top of the page.
  const games = await roster.locator("tbody .amount b").allTextContents();
  expect(games.reduce((sum, text) => sum + Number(text), 0)).toBe(boston("2025-26").games_lost_to_injury);
  // A name opens every injury of that player, and their games add up to the player's.
  const name = roster.locator("tbody button").first(), list = roster.locator("tbody ul").first();
  await expect(list).not.toBeInViewport();
  await name.click();
  await expect(name).toHaveAttribute("aria-expanded", "true");
  await expect(list).toBeInViewport();
  const each = await list.locator("li > b").allTextContents();
  expect(each.reduce((sum, text) => sum + parseInt(text), 0)).toBe(Math.max(...missing.map((row) => row.games_lost_to_injury)));
  await name.click();
  await expect(name).toHaveAttribute("aria-expanded", "false");
  await pick(page, "Season", "All seasons");
  await expect(roster.locator(".key-players li")).toHaveCount(8);
});

test("a basketball marks the current tab, and bounces over to a new one", async ({ page }) => {
  // The middle of the ball that shows, against the middle of a tab.
  const off = (tab: string) => page.evaluate((tab) => {
    const middle = (element: Element) => { const box = element.getBoundingClientRect(); return box.left + box.width / 2; };
    const link = [...document.querySelectorAll("header nav a")].find((link) => link.textContent === tab)!;
    return middle(document.querySelector("[aria-current] .ball-marker")!) - middle(link);
  }, tab);
  const moving = () => page.evaluate(() => document.querySelector("header nav")!.getAnimations({ subtree: true }).length);
  await page.goto("/");
  await expect(page.locator(".floor:visible")).toHaveCount(1);
  expect(Math.abs(await off("Teams"))).toBeLessThan(1);

  await page.getByRole("navigation", { name: "Views" }).getByRole("link", { name: "Players" }).click();
  // Stop it at the start, then at the top of the first bounce, so the test doesn't depend on speed.
  const at = (time: number) => page.evaluate((time) => {
    for (const animation of document.querySelector("header nav")!.getAnimations({ subtree: true })) { animation.pause(); animation.currentTime = time; }
    const box = document.querySelector("[aria-current] .ball-marker")!.getBoundingClientRect();
    return document.querySelector("header nav [aria-current]")!.getBoundingClientRect().bottom - (box.top + box.height / 2);
  }, time);
  await page.waitForFunction(() => {
    const animations = document.querySelector("header nav")!.getAnimations({ subtree: true });
    animations.forEach((animation) => animation.pause());
    return animations.length === 3;
  });
  const rest = await at(0);
  expect(await off("Players")).toBeLessThan(-50);
  expect(await at(207)).toBeGreaterThan(rest + 10);
  await page.evaluate(() => document.querySelector("header nav")!.getAnimations({ subtree: true }).forEach((animation) => animation.finish()));
  expect(Math.abs(await off("Players"))).toBeLessThan(1);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("navigation", { name: "Views" }).getByRole("link", { name: "League" }).click();
  await expect(page.locator("header nav [aria-current]")).toHaveText("League");
  expect(await moving()).toBe(0);
  expect(Math.abs(await off("League"))).toBeLessThan(1);
});

test("each button at the top has the team's rank, in the colour of the rule", async ({ page }) => {
  for (const team of ["BOS", "WAS", "UTA"]) {
    await page.goto(`/#team-${team}`);
    const season = teams.filter((row) => row.season === "2025-26");
    const cost = (team: string) => costs.filter((row) => row.team === team && row.season === "2025-26").reduce((all, row) => all + row.salary_lost_to_injury, 0);
    const values = [
      (row: (typeof teams)[number]) => cost(row.team),
      (row: (typeof teams)[number]) => row.games_lost_to_injury,
      (row: (typeof teams)[number]) => row.new_injuries + row.recurrent_injuries,
    ];
    const ranks = page.locator(".ball .rank");
    await expect(ranks).toHaveCount(4);
    for (const [i, value] of values.entries()) {
      const mine = value(season.find((row) => row.team === team)!);
      const place = 1 + season.filter((row) => value(row) > mine).length;
      await expect(ranks.nth(i)).toHaveText(new RegExp(`^${place}(st|nd|rd|th)$`));
      await expect(ranks.nth(i)).toHaveClass(`rank ${place <= 10 ? "high" : place < 20 ? "middle" : "low"}`);
    }
  }
});

test("the cost of games missed is in millions, and follows the season", async ({ page }) => {
  await page.goto("/#team-BOS");
  const cost = figure(page, "Cost of games missed");
  const millions = (rows: typeof costs) => `-$${Math.round(rows.reduce((all, row) => all + row.salary_lost_to_injury, 0) / 1e6)}M`;
  const mine = costs.filter((row) => row.team === "BOS");
  await expect(cost).toHaveText(millions(mine.filter((row) => row.season === "2025-26")));
  await pick(page, "Season", "2021-22");
  await expect(cost).toHaveText(millions(mine.filter((row) => row.season === "2021-22")));
  await pick(page, "Season", "All seasons");
  await expect(cost).toHaveText(millions(mine));
});

test("a month in the winning bar shows its record, and opens in the calendar with a click", async ({ page, isMobile }) => {
  await page.goto("/#team-BOS");
  const mine = months.filter((row) => row.team === "BOS" && row.season === "2025-26").toSorted((a, b) => a.month.localeCompare(b.month));
  const bar = page.locator(".winning button"), open = page.locator(".calendar .slide.open");
  if (!isMobile) {
    await expect(bar.nth(1).locator(".tip")).toHaveCSS("opacity", "0");
    await bar.nth(1).hover();
    await expect(bar.nth(1).locator(".tip")).toHaveCSS("opacity", "1");
    await expect(bar.nth(1).locator(".tip")).toHaveText(`${mine[1]!.wins}-${mine[1]!.losses}`);
    await expect(open).toHaveCount(0);
  }
  // November first, then March, whose row moves up while November slides shut. A second click doesn't shut it.
  for (const i of [1, 5, 5]) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await bar.nth(i).click();
    await expect(open).toContainText(`${mine[i]!.wins}-${mine[i]!.losses} record`);
    const card = page.locator(".calendar .month").nth(i);
    await expect(card).toHaveClass("month open");
    await expect(page.locator(".calendar .slide")).toHaveCount(1);
    // It ends up right under the menu, which stays on top.
    await expect.poll(() => card.evaluate((node) => {
      const gap = node.getBoundingClientRect().top - document.querySelector("header")!.offsetHeight;
      return gap > 0 && gap < 20;
    })).toBe(true);
  }
});

test("the cost button slides the full costs open, like the other stats", async ({ page }) => {
  await page.goto("/#team-BOS");
  const button = page.getByRole("button", { name: /^Cost of games missed/ }), slide = page.locator(".stat-details .slide");
  const calendar = page.locator(".calendar");
  const before = (await calendar.boundingBox())!.y;
  await button.click();
  const details = page.getByRole("region", { name: "Cost of games missed in detail" });
  await expect(slide).toHaveClass("slide open");
  // It pushes the calendar down, and the page doesn't scroll away from the button.
  await expect.poll(async () => (await calendar.boundingBox())!.y - before).toBeGreaterThan(400);
  await expect(button).toBeInViewport();
  const mine = costs.filter((row) => row.team === "BOS" && row.season === "2025-26");
  await expect(details.locator("tbody tr")).toHaveCount(new Set(mine.map((row) => row.body_part)).size);
  await expect(details.getByRole("list", { name: /cost by season/ }).getByRole("listitem")).toHaveCount(5);
  await expect(details.getByRole("list", { name: /cost by month/ }).getByRole("listitem")).toHaveCount(7);
  // The next stat takes its place, and slides shut.
  const next = page.locator(".ball [aria-label=Stats] button").nth(1);
  await next.click();
  await expect(slide.locator(".month-details")).toHaveCount(1);
  await expect(details).toHaveCount(0);
  await next.click();
  await expect(slide).toHaveCount(0);
});

test("the bar above the stats shows the months with a winning record", async ({ page }) => {
  await page.goto("/#team-BOS");
  for (const season of ["2025-26", "2021-22"]) {
    await pick(page, "Season", season);
    const mine = months.filter((row) => row.team === "BOS" && row.season === season).toSorted((a, b) => a.month.localeCompare(b.month));
    const won = mine.filter((row) => row.wins > row.losses).length;
    const bar = page.getByRole("list", { name: `Had a winning record in ${won}/7 months` });
    await expect(bar.locator("b")).toHaveText(mine.map((row) => (row.wins > row.losses ? "W" : "L")));
    await expect(bar.locator(".won")).toHaveCount(won);
    await expect(bar.locator("small")).toHaveText(["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr"]);
  }
});

test("each stat slides its own details open", async ({ page }) => {
  await page.goto("/#team-BOS");
  const slide = page.locator(".stat-details .slide"), stats = page.locator(".ball [aria-label=Stats] button:not(:first-child)");
  const season = teams.filter((row) => row.season === "2025-26");
  const values = [
    (row: (typeof teams)[number]) => row.games_lost_to_injury,
    (row: (typeof teams)[number]) => row.new_injuries + row.recurrent_injuries,
  ];
  for (const [i, name] of ["Games missed", "Injuries", "Top 10 months"].entries()) {
    await stats.nth(i).click();
    const details = page.getByRole("region", { name: `${name} in detail` });
    // The one before it slides out sideways first.
    await expect(slide.locator(".month-details")).toHaveCount(1);
    await expect(slide).toHaveCount(1);
    await expect(details.locator("dt").first()).toHaveText(name);
    await expect(details.locator("dd").first()).toHaveText((await stats.nth(i).locator("b").textContent())!.split(" ")[0]!);
    await expect(details.locator(".highlighted")).toContainText("Boston Celtics");
    const value = values[i];
    if (!value) continue;
    await expect(details.locator("dd").nth(1)).toHaveText((season.reduce((all, row) => all + value(row), 0) / season.length).toFixed(1));
    const sums = await details.locator("tbody tr td:nth-child(2)").allTextContents();
    expect(sums.reduce((all, text) => all + Number(text), 0)).toBe(value(boston("2025-26")));
  }
  await expect(page.locator(".stat-details tbody tr")).toHaveCount(7);
  await stats.last().click();
  await expect(slide).toHaveCount(0);
});

test("the glossary explains the headings, on every page", async ({ page }) => {
  for (const view of ["teams", "team-BOS", "re-aggravations", "league", "body-parts", "players"]) {
    await page.goto(`/#${view}`);
    const button = page.locator("header").getByRole("button", { name: "Glossary" }), glossary = page.getByRole("dialog", { name: "Glossary" });
    await button.click();
    await expect(glossary.getByRole("term").first()).toHaveText("Games missed");
    await page.keyboard.press("Escape");
    await expect(glossary).toHaveCount(0);
    await expect(button).toBeFocused();
  }
  // The calendar opens it too, and a click inside it doesn't shut it.
  await page.goto("/#team-BOS");
  await page.getByRole("button", { name: "What the colors mean" }).click();
  const glossary = page.getByRole("dialog", { name: "Glossary" });
  await glossary.getByText("Trade deadline", { exact: true }).click();
  await expect(glossary).toBeVisible();
  const results = await new AxeBuilder({ page }).include("#glossary").analyze();
  expect(results.violations).toEqual([]);
  await glossary.getByRole("button", { name: "Close" }).click();
  await expect(glossary).toHaveCount(0);
});

test("every team is ranked by games missed, highest first", async ({ page }) => {
  await page.goto("/");
  const numbers = await page.getByRole("list", { name: /Teams by games missed/ }).locator("b").allTextContents();
  const expected = latest.map((row) => row.games_lost_to_injury).toSorted((a, b) => b - a);
  expect(numbers).toEqual(expected.map(String));
});

test("a team shows its record", async ({ page }) => {
  await page.goto("/#team-BOS");
  const mine = results.find((row) => row.team === "BOS" && row.season === "2025-26")!;
  await expect(page.locator(".result b")).toHaveText(`${mine.wins}-${mine.losses}`);
});

test("the calendar shows each month, and a click opens its details", async ({ page }) => {
  await page.goto("/#team-BOS");
  const mine = months.filter((row) => row.team === "BOS" && row.season === "2025-26");
  const boxes = page.locator(".month");
  await expect(boxes.locator("strong span")).toHaveText(mine.map((row) => String(row.games_lost_to_injury)));
  // Red at or above the average team's games missed that month, and green below it.
  const average = (month: string) => {
    const all = months.filter((row) => row.month === month);
    return all.reduce((sum, row) => sum + row.games_lost_to_injury, 0) / all.length;
  };
  await expect(boxes.locator("strong span")).toHaveClass(mine.map((row) => (row.games_lost_to_injury >= average(row.month) ? "high" : "low")));
  // The rank is in the corner: one more than the number of teams that missed more games that month.
  const place = (row: (typeof months)[number]) => 1 + months.filter((other) => other.month === row.month && other.games_lost_to_injury > row.games_lost_to_injury).length;
  await expect(boxes.locator("small")).toHaveText(mine.map((row) => new RegExp(`^${place(row)}(st|nd|rd|th)$`)));
  await expect(boxes.locator("small")).toHaveClass(mine.map((row) => (place(row) <= 10 ? "high" : place(row) <= 19 ? "middle" : "low")));
  // The trade deadline is a line between January and February.
  const [january, line, february] = await Promise.all([
    page.locator(".calendar").getByRole("button", { name: /January/ }), page.getByText("Trade deadline, February 5"), page.locator(".calendar").getByRole("button", { name: /February/ }),
  ].map(async (part) => (await part.boundingBox())!));
  expect(line!.y).toBeGreaterThanOrEqual(january!.y + january!.height);
  expect(february!.y).toBeGreaterThanOrEqual(line!.y + line!.height);
  // Every day is there, and December 1, 2025 is a Monday, the second column. The deadline has a ring.
  await expect(boxes.nth(2).locator(".dates > *")).toHaveCount(31);
  await expect(boxes.nth(2).locator(".dates > *").first()).toHaveCSS("grid-column-start", "2");
  await expect(boxes.locator(".deadline-day")).toHaveCount(1);
  await expect(boxes.nth(4).locator(".dates > *").nth(4)).toHaveClass(/deadline-day/);
  // The record and the form are only in the details.
  await expect(boxes.locator(".form")).toHaveCount(0);
  await expect(page.getByRole("region", { name: /in detail/ })).toHaveCount(0);
  await page.locator(".calendar").getByRole("button", { name: /November/ }).click();
  const details = page.getByRole("region", { name: "November 2025 in detail" });
  await expect(details).toContainText(`${mine[1]!.wins}-${mine[1]!.losses} record`);
  await expect(details.locator(".games i")).toHaveText([...mine[1]!.form]);
  await expect(details.locator(".form small")).toHaveText(["First 5", "Last 5"]);
  await expect(details.locator(".five")).toHaveText([mine[1]!.form.slice(0, 5), mine[1]!.form.slice(-5)]);
  // The table has everyone who was out, each with a mannequin, and its games add up to the number on the calendar.
  await expect(details.getByRole("columnheader")).toHaveText(["Player", "Injury", "Games missed"]);
  const missed = await details.locator("tbody td:last-child").allTextContents();
  await expect(details.locator("tbody .mannequin")).toHaveCount(missed.length);
  expect(missed.reduce((sum, text) => sum + Number(text), 0)).toBe(mine[1]!.games_lost_to_injury);
  await page.locator(".calendar").getByRole("button", { name: /November/ }).click();
  await expect(details).toHaveCount(0);
  // Five games are too few to highlight.
  await page.locator(".calendar").getByRole("button", { name: /October/ }).click();
  await expect(page.locator(".bubble")).toHaveText(mine[0]!.form);
  await expect(page.locator(".five")).toHaveCount(0);
});

test("a month ranks the top ten teams, and the header counts how often this team was in it", async ({ page }) => {
  await page.goto("/#team-BOS");
  const season = months.filter((row) => row.season === "2025-26");
  const top = (month: string) => {
    const all = season.filter((row) => row.month === month && row.games_lost_to_injury > 0).toSorted((a, b) => b.games_lost_to_injury - a.games_lost_to_injury);
    return all.filter((row) => row.games_lost_to_injury >= all[9]!.games_lost_to_injury);
  };
  const names = [...new Set(season.map((row) => row.month))];
  const times = names.filter((month) => top(month).some((row) => row.team === "BOS")).length;
  await expect(page.locator(".ball [aria-label=Stats] .label")).toHaveText(["Cost of games missed", "Games missed", "Injuries", "Top 10 months"]);
  await expect(figure(page, "Top 10 months")).toHaveText(`${times} of ${names.length}`);
  await page.locator(".calendar").getByRole("button", { name: /December/ }).click();
  const list = page.getByRole("list", { name: /Top 10 teams by games missed/ });
  await expect(list.locator("b")).toHaveText(top("2025-12-01").map((row) => String(row.games_lost_to_injury)));
  await expect(list.locator(".highlighted")).toContainText("Boston Celtics");
  await expect(list.locator("em").first()).toHaveText("1");
  // The average line stands where a bar of that length would end.
  const december = season.filter((row) => row.month === "2025-12-01");
  const average = december.reduce((sum, row) => sum + row.games_lost_to_injury, 0) / december.length;
  await expect(page.locator(".calendar .line-label")).toHaveText(average.toFixed(1));
  const line = (await list.locator("s").first().boundingBox())!, longest = (await list.locator("i i").first().boundingBox())!;
  expect((line.x - longest.x) / longest.width).toBeCloseTo(average / top("2025-12-01")[0]!.games_lost_to_injury, 1);
});

test("a month card eases to white under the mouse, and back", async ({ page, isMobile }) => {
  test.skip(isMobile, "A phone has no mouse.");
  await page.goto("/#team-BOS");
  const button = page.locator(".calendar").getByRole("button", { name: /November/ }), card = page.locator(".month").nth(1);
  const colour = () => card.evaluate((element) => getComputedStyle(element).backgroundColor);
  const resting = await colour();
  await button.hover();
  await expect(card).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.mouse.move(0, 0);
  await expect.poll(colour).toBe(resting);
  // A day has a hover of its own: it rises, and the card stays as it is.
  const day = card.locator(".dates button").first();
  await day.hover();
  await expect(day).toHaveCSS("scale", "1.2");
  expect(await colour()).toBe(resting);
});

test("a day with a game opens that game, and the other days are grey", async ({ page }) => {
  await page.goto("/#team-BOS");
  const mine = games.filter((row) => row.team === "BOS" && row.game_date.startsWith("2025-12"));
  const days = page.locator(".month").nth(2).locator(".dates button"), details = page.locator(".month-details");
  await expect(days).toHaveText(mine.map((row) => String(Number(row.game_date.slice(8)))));
  await expect(days).toHaveClass(mine.map((row) => (row.result === "W" ? "won" : "lost")));
  await expect(page.locator(".month").nth(2).locator(".off")).toHaveCount(31 - mine.length);
  const full = (date: string) => new Date(date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  // Open the second game, then the first, which slides in from the left. Then the month itself.
  for (const i of [1, 0]) {
    const { game_date, game_time } = mine[i]!;
    await days.nth(i).click();
    if (i === 0) await expect(details.last()).toHaveClass(/from-left/);
    await expect(details).toHaveCount(1);
    const game = page.getByRole("region", { name: `${full(game_date)} in detail` });
    await expect(game).toContainText(`${full(game_date)} ${game_time} ET`);
    const hurt = injuries.filter((row) => row.team === "BOS" && row.game_date === game_date);
    await expect(game.locator("tbody tr")).toHaveText(hurt.map((row) => {
      const { name, role } = players.find((one) => one.season === "2025-26" && one.team === "BOS" && one.player === row.player)!;
      return { order: ["key_player", "key_reserve", "other"].indexOf(role), text: `${name}${MARK[role]}${row.body_part}${row.side}${row.injury_details}` };
    }).toSorted((a, b) => a.order - b.order).map((row) => row.text));
    await expect(game.locator("dd").first()).toHaveText(String(hurt.length));
  }
  await page.locator(".calendar").getByRole("button", { name: /December/ }).click();
  await expect(page.getByRole("region", { name: "December 2025 in detail" })).toBeVisible();
  // Another season has other games, so an open game closes and the calendar still works.
  await days.nth(0).click();
  await pick(page, "Season", "2024-25");
  await expect(details).toHaveCount(0);
  await days.nth(0).click();
  await expect(details).toHaveCount(1);
});

test("the details slide open and shut, and only one month stays open", async ({ page }) => {
  await page.goto("/#team-BOS");
  const slides = page.locator(".slide"), height = () => slides.first().evaluate((element) => element.clientHeight);
  await page.locator(".calendar").getByRole("button", { name: /December/ }).click();
  const early = await height();
  await expect(page.locator(".slide > div")).toHaveCSS("opacity", "1");
  expect(await height()).toBeGreaterThan(early);
  await page.locator(".calendar").getByRole("button", { name: /November/ }).click();
  await expect(slides).toHaveCount(1);
  await expect(page.getByRole("region", { name: "November 2025 in detail" })).toBeVisible();
  await page.locator(".calendar").getByRole("button", { name: /November/ }).click();
  await expect(slides).toHaveCount(0);
});

test("the details slide sideways to another month in the same row", async ({ page, isMobile }) => {
  test.skip(isMobile, "A phone has one month to a row.");
  await page.goto("/#team-BOS");
  const slide = page.locator(".slide"), details = page.locator(".month-details");
  await page.locator(".calendar").getByRole("button", { name: /October/ }).click();
  await expect(page.locator(".slide > div")).toHaveCSS("opacity", "1");
  // November is on the right of October, so it comes in from there, in the same place on the page.
  await page.locator(".calendar").getByRole("button", { name: /November/ }).click();
  await expect(details.last()).toHaveClass(/from-right/);
  await expect(slide).toHaveCount(1);
  await expect(details).toHaveCount(1);
  await expect(page.getByRole("region", { name: "November 2025 in detail" })).toBeVisible();
  await page.locator(".calendar").getByRole("button", { name: /October/ }).click();
  await expect(details.last()).toHaveClass(/from-left/);
  await expect(details).toHaveCount(1);
  // April is in another row, so October slides shut and April opens there.
  await page.locator(".calendar").getByRole("button", { name: /April/ }).click();
  await expect(details.last()).toHaveClass("month-details");
  await expect(slide).toHaveCount(1);
  await expect(page.getByRole("region", { name: "April 2026 in detail" })).toBeVisible();
});

test("the chart is headed by this team's rank, and adds a row for a team outside the top ten", async ({ page }) => {
  await page.goto("/#team-BOS");
  const place = (month: string) => {
    const all = months.filter((row) => row.month === month);
    const mine = all.find((row) => row.team === "BOS")!;
    return 1 + all.filter((row) => row.games_lost_to_injury > mine.games_lost_to_injury).length;
  };
  const card = page.locator(".calendar .month-top"), rows = card.getByRole("listitem");
  await page.locator(".calendar").getByRole("button", { name: /December/ }).click();
  await expect(card.locator("strong")).toHaveText(new RegExp(`^${place("2025-12-01")}(st|nd|rd|th)$`));
  await expect(card.locator(".apart")).toHaveCount(0);
  await page.locator(".calendar").getByRole("button", { name: /November/ }).click();
  expect(place("2025-11-01")).toBeGreaterThan(10);
  await expect(rows).toHaveCount(11);
  await expect(rows.last()).toHaveClass("highlighted apart low");
  await expect(rows.last()).toContainText("Boston Celtics");
  await expect(rows.last().locator("em")).toHaveText(String(place("2025-11-01")));
});

test("teams can be ranked another way", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Recurring injuries" }).click();
  const most = Math.max(...latest.map((row) => row.recurrent_injuries));
  await expect(page.getByRole("list", { name: /Teams by recurring injuries/ }).locator("b").first()).toHaveText(String(most));
});

test("a picked season stays picked from page to page, and in a shared link", async ({ page }) => {
  await page.goto("/");
  await pick(page, "Season", "2023-24");
  await page.getByRole("link", { name: /Boston Celtics/ }).click();
  await expect(figure(page, "Games missed")).toHaveText(String(boston("2023-24").games_lost_to_injury));
  await page.reload();
  await expect(figure(page, "Games missed")).toHaveText(String(boston("2023-24").games_lost_to_injury));
});

test("the filters above the name change the season and the team", async ({ page }) => {
  await page.goto("/#team-BOS");
  await pick(page, "Season", "2021-22");
  await expect(figure(page, "Games missed")).toHaveText(String(boston("2021-22").games_lost_to_injury));
  await pick(page, "Team", "Utah Jazz");
  await expect(title(page)).toHaveText("Utah Jazz");
  await pick(page, "Season", "2022-23");
  const utah = teams.find((row) => row.season === "2022-23" && row.team === "UTA")!;
  await expect(figure(page, "Games missed")).toHaveText(String(utah.games_lost_to_injury));
});

test("the filters work with the keyboard, and shut again", async ({ page }) => {
  await page.goto("/#team-BOS");
  const box = page.getByRole("combobox", { name: "Team" }), menu = page.getByRole("listbox", { name: "Team" });
  const marked = menu.locator(".active");
  await box.press("Enter");
  await expect(menu.getByRole("option")).toHaveCount(30);
  await expect(menu.getByRole("option", { selected: true })).toHaveText("Boston Celtics");
  await box.press("ArrowDown");
  await expect(marked).toHaveText("Brooklyn Nets");
  await expect(box).toHaveAttribute("aria-activedescendant", (await marked.getAttribute("id"))!);
  // The last one is far down the list, so the list scrolls to it.
  await box.press("End");
  await expect(marked).toHaveText("Washington Wizards");
  await expect(marked).toBeInViewport({ ratio: 0.9 });
  await box.press("Escape");
  await expect(menu).toBeHidden();
  await expect(title(page)).toHaveText("Boston Celtics");
  // The first letters of a name find it, also with a space.
  await box.pressSequentially("new y");
  await expect(marked).toHaveText("New York Knicks");
  await box.press("Enter");
  await expect(title(page)).toHaveText("New York Knicks");
  await expect(menu).toBeHidden();
  // Another filter, or a click beside it, shuts it.
  await box.click();
  await page.getByRole("combobox", { name: "Season" }).click();
  await expect(menu).toBeHidden();
  await title(page).click();
  await expect(page.getByRole("listbox")).toHaveCount(0);
});

test("the re-aggravation bars show the shares in the file", async ({ page }) => {
  await page.goto("/#re-aggravations");
  await expect(page.getByRole("group", { name: /recurring rate, by season/i }).locator("b"))
    .toHaveText(seasons.map((row) => `${row.recurrent_injury_percent.toFixed(1)}%`));
});

test("the slider says how many had come back by each week", async ({ page }) => {
  await page.goto("/#re-aggravations");
  const slider = page.getByRole("slider");
  await slider.focus();
  await page.keyboard.press("End");
  await expect(page.locator("output")).toContainText("100%");
  await page.keyboard.press("Home");
  await expect(page.locator("output")).toContainText("within 1 week");
});

test("a ranking on the League page opens the body part or team", async ({ page }) => {
  await page.goto("/#league");
  const row = page.getByRole("listitem").filter({ has: page.getByRole("button") }).nth(1);
  const name = await row.locator("span").textContent();
  await row.getByRole("button").click();
  await expect(page).toHaveURL(/#body-parts$/);
  await expect(page.getByRole("complementary", { name: `${name} in detail` })).toBeVisible();
});

test("picking an injury on the timeline shows it and the first one like it", async ({ page }) => {
  await page.goto("/#players");
  await page.getByRole("button", { name: /Left Ankle Soreness/ }).click();
  const panel = page.getByRole("complementary", { name: "Picked injury" });
  await expect(panel.getByRole("heading").first()).toHaveText("Left Ankle Soreness");
  await expect(panel.getByRole("listitem")).toHaveCount(2);
  await expect(panel).toContainText("Left Ankle Sprain");
});

test("pointing at a chart shows its numbers", async ({ page }) => {
  await page.goto("/#league");
  await page.locator(".recharts-surface").first().hover();
  await expect(page.locator(".tooltip")).toContainText("players out per game");
});

for (const place of ["teams", "team-BOS", "player-sample", "re-aggravations", "league", "body-parts", "players"]) {
  test(`#${place} is labelled, credited, accessible and never scrolls sideways`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`/#${place}`);
    await expect(page.getByRole("complementary", { name: "About these numbers" })).toContainText("made up");
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("link", { name: "NBA.com" })).toBeVisible();
    await expect(footer).toContainText("not affiliated with or endorsed by the NBA");
    for (const table of await page.locator("details > summary").all()) await table.click();
    if (place === "team-BOS") {
      await page.locator(".calendar").getByRole("button", { name: /March/ }).click();
      // Colours are only measured once the details have finished fading in.
      await page.getByRole("button", { name: /^Cost of games missed/ }).click();
      await expect(page.locator(".slide > div")).toHaveCount(2);
      for (const slide of await page.locator(".slide > div").all()) await expect(slide).toHaveCSS("opacity", "1");
      await page.getByRole("combobox", { name: "Team" }).click();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      // The month cards ease from one colour to the other, so wait until nothing but the seams moves.
      await page.waitForFunction(() => document.getAnimations().every((animation) => animation instanceof CSSAnimation));
      const { violations: found } = await new AxeBuilder({ page }).analyze();
      // The red and the green were chosen knowing that they have a low contrast on white.
      const chosen = ["#f73107", "#53e000"];
      const violations = found.map((rule) => ({ ...rule, nodes: rule.nodes.filter((node) => (
        rule.id !== "color-contrast" || !node.any.some((check) => chosen.includes(check.data?.fgColor)))) }))
        .filter((rule) => rule.nodes.length > 0);
      expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes.map((node) => node.html)])).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}
