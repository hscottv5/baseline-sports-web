import { expect, test } from "vitest";
import { ALL, calendarMonths, leagueShare, money, monthTotals, partTotals, playerInjuries, teamCosts, teamStats, teamTotals, rankTeams, rosterPlayers, topTen, weekTotals } from "../../src/numbers";
import { sample } from "./sample";

const add = <Row>(rows: Row[], value: (row: Row) => number) => rows.reduce((total, row) => total + value(row), 0);

// Every view must give the same totals, because they are the same injuries counted another way.
test.each([ALL, ...sample.about.seasons])("the views agree with each other: %s", (season) => {
  const league = leagueShare(sample.leagueSeasons, season);
  const teams = teamTotals(sample.teams, season);
  const parts = partTotals(sample.bodyParts, season);
  expect(add(teams, (row) => row.recurrent)).toBe(league.recurrent);
  expect(add(parts, (row) => row.recurrent)).toBe(league.recurrent);
  expect(weekTotals(sample.recurrenceGaps, season).at(-1)!.byThen).toBeCloseTo(100);
});

test.each([ALL, ...sample.about.seasons])("the players of every team add up to the team: %s", (season) => {
  for (const { team, gamesLost } of teamTotals(sample.teams, season)) {
    const roster = rosterPlayers(sample, team, season);
    expect(add(roster, (row) => row.gamesLost)).toBe(gamesLost);
    expect(add(roster, (row) => row.cost)).toBe(teamCosts(sample, team, season).mine);
    expect(roster.filter((row) => row.role === "key_player")).toHaveLength(5);
    expect(roster.filter((row) => row.role === "key_reserve")).toHaveLength(3);
    // However many injuries a player had, every missed game belongs to one of them.
    expect(roster.every((row) => add(row.injuries, (one) => one.gamesLost) === row.gamesLost && add(row.parts, (one) => one.gamesLost) === row.gamesLost)).toBe(true);
    // A top injury, unless no injury cost a game.
    expect(roster.every((row) => (row.parts.length === 0) === (row.gamesLost === 0))).toBe(true);
  }
});

test("a player's games are split into injuries, and one that comes back is recurring", () => {
  const games = Array.from({ length: 12 }, (_, i) => `2025-11-${String(i + 1).padStart(2, "0")}`);
  const out = (i: number, side: string, type = "Sprain") => ({ team: "BOS", player: "P1", game_date: games[i]!, body_part: "Ankle", side, injury_details: `${side} Ankle ${type}` });
  const rows = [out(0, "Left", "Soreness"), out(1, "Left"), out(2, "Left"), out(5, "Right"), out(8, "Left"), out(11, "Left"), out(11, "Right")];
  expect(playerInjuries(rows, games).map(({ details, first, gamesLost, recurring }) => [details, first.slice(-2), gamesLost, recurring])).toEqual([
    // Back for five games is the same injury, and back for five on the other ankle too.
    ["Left Ankle Sprain", "01", 5, false], ["Right Ankle Sprain", "06", 2, false],
  ]);
  expect(playerInjuries([out(0, "Left"), out(7, "Left")], games).map((row) => row.recurring)).toEqual([false, true]);
});

test("weeks without a return still get a place in the chart", () => {
  const rows = [{ season: "2025-26", weeks_later: 2, recurrent_injuries: 1 }, { season: "2025-26", weeks_later: 4, recurrent_injuries: 3 }];
  expect(weekTotals(rows, ALL)).toEqual([
    { week: 1, count: 0, byThen: 0 }, { week: 2, count: 1, byThen: 25 },
    { week: 3, count: 0, byThen: 25 }, { week: 4, count: 3, byThen: 100 }]);
});

test("months run from October to April, and a month without games is null", () => {
  const row = (month: string, games: number, lost: number) => (
    { season: "2025-26", month, team_games: games, games_lost_to_injury: lost });
  expect(monthTotals([row("2026-04-01", 5, 10), row("2025-10-01", 4, 2)], ALL))
    .toEqual([0.5, null, null, null, null, null, 2]);
});

test("nothing to add up gives zeros, not NaN", () => {
  expect(leagueShare([], ALL)).toEqual({ injuries: 0, recurrent: 0, share: 0 });
  expect(weekTotals([], ALL)).toEqual([]);
});

test("a calendar month adds up its own body areas, the most games first", () => {
  const month = "2025-11-01", season = "2025-26", team = "BOS";
  const mine = [{ season, team, month, team_games: 4, games_lost_to_injury: 6, wins: 3, losses: 1, form: "WWLW" }];
  const part = (body_part: string, injuries: number, games_lost_to_injury: number, of = team) => (
    { season, team: of, month, body_part, injuries, games_lost_to_injury, salary_lost_to_injury: 0 });
  const rows = [part("Knee", 1, 2), part("Ankle", 2, 4), part("Hip", 0, 0), part("Neck", 1, 9, "UTA")];
  const files = { teamMonths: mine, teamMonthBodyParts: rows, teamGames: [], teamGameInjuries: [], teamPlayers: [] };
  const [november, ...others] = calendarMonths(files, team, season);
  expect(others).toEqual([]);
  expect(november).toMatchObject({ title: "November 2025", record: "3-1", form: "WWLW", gamesLost: 6, outPerGame: 1.5 });
  expect(november!.bodyParts).toEqual([{ part: "Ankle", injuries: 2, gamesLost: 4 }, { part: "Knee", injuries: 1, gamesLost: 2 }]);
  expect(calendarMonths(files, team, ALL)[0]!.form).toBe("");
});

test("the body areas of each month add up to its games missed", () => {
  const total = new Map<string, number>();
  for (const row of sample.teamMonthBodyParts) {
    const key = `${row.team} ${row.month}`;
    total.set(key, (total.get(key) ?? 0) + row.games_lost_to_injury);
  }
  for (const row of sample.teamMonths) expect(total.get(`${row.team} ${row.month}`) ?? 0).toBe(row.games_lost_to_injury);
});

test("the games of each month add up to its results and its games missed", () => {
  for (const { season, team } of sample.teams.filter((row) => row.team < "D")) {
    for (const month of calendarMonths(sample, team, season)) {
      expect(month.games.map((game) => game.result).join("")).toBe(month.form);
      expect(month.games.reduce((sum, game) => sum + game.injuries.length, 0)).toBe(month.gamesLost);
    }
  }
  expect(calendarMonths(sample, "BOS", ALL).every((month) => month.games.length === 0)).toBe(true);
});

test("a calendar month is compared with the average team in that month", () => {
  const row = (team: string, month: string, lost: number) => (
    { season: "2025-26", team, month, team_games: 10, games_lost_to_injury: lost, wins: 10, losses: 0, form: "W".repeat(10) });
  const rows = [row("BOS", "2025-11-01", 5), row("UTA", "2025-11-01", 20), row("MIA", "2025-11-01", 11), row("UTA", "2025-12-01", 90)];
  const files = { teamMonths: rows, teamMonthBodyParts: [], teamGames: [], teamGameInjuries: [], teamPlayers: [] };
  expect(calendarMonths(files, "BOS", "2025-26")).toMatchObject([{ name: "November", gamesLost: 5, league: 12 }]);
});

test("the top ten shares places in a tie, and counts the months a team was in it", () => {
  const row = (team: string, month: string, lost: number) => (
    { season: "2025-26", team, month, team_games: 10, games_lost_to_injury: lost, wins: 10, losses: 0, form: "W".repeat(10) });
  // 20 games for T0, 19 for T1, and so on. T10 ties with T9 for 10th.
  const november = Array.from({ length: 12 }, (_, i) => row(`T${i}`, "2025-11-01", i === 10 ? 11 : 20 - i));
  expect(topTen(november).map(({ team, place }) => [team, place]).slice(8)).toEqual([["T8", 9], ["T10", 10], ["T9", 10]]);
  expect(rankTeams(november).at(-1)).toEqual({ team: "T11", gamesLost: 9, place: 12 });
  const all = [...november, row("T11", "2025-12-01", 1), row("T0", "2025-12-01", 0)];
  const teams = [...new Set(all.map((row) => row.team))].map((team) => (
    { ...sample.teams[0]!, season: "2025-26", team }));
  const times = (team: string) => {
    const { topMonths, months } = teamStats({ teams, teamMonths: all, teamBodyParts: [] }, team, "2025-26");
    return [topMonths.mine.value, months.length];
  };
  expect(times("T0")).toEqual([1, 2]);
  expect(times("T11")).toEqual([1, 2]);
});

test.each([ALL, "2025-26"])("the months and body areas of a team add up to its cost, and the teams to the league's: %s", (season) => {
  const teams = teamTotals(sample.teams, season);
  const costs = teams.map((row) => teamCosts(sample, row.team, season));
  for (const [i, { mine, months, parts, each }] of costs.entries()) {
    expect(add(months, (row) => row.cost)).toBe(mine);
    expect(add(parts, (row) => row.cost)).toBe(mine);
    expect(add(parts, (row) => row.gamesLost)).toBe(teams[i]!.gamesLost);
    expect(each * teams[i]!.gamesLost).toBeCloseTo(mine, 2);
  }
  expect(add(costs, (row) => row.mine) / teams.length).toBeCloseTo(costs[0]!.league, 2);
  const highest = costs.find((row) => row.place === 1)!;
  expect(highest.mine).toBe(Math.max(...costs.map((row) => row.mine)));
});

test("money is short, and never rounds up to 1000K", () => {
  expect([0, 122_800, 999_499, 999_500, 4_120_000].map(money)).toEqual(["$0", "-$123K", "-$999K", "-$1.0M", "-$4.1M"]);
});

test.each([ALL, "2025-26"])("the body parts of a team add up to its stats: %s", (season) => {
  for (const { team, recurrent } of teamTotals(sample.teams, season)) {
    const { gamesLost, injuries, parts, months } = teamStats(sample, team, season);
    expect(add(parts, (row) => row.gamesLost)).toBe(gamesLost.mine.value);
    expect(add(parts, (row) => row.injuries)).toBe(injuries.mine.value);
    expect(add(parts, (row) => row.recurrent)).toBe(recurrent);
    expect(add(months, (row) => row.gamesLost)).toBe(gamesLost.mine.value);
  }
});
