// The sums behind the page. Every section asks for one season, or for ALL of them added together.
import { ROLES, type Role } from "./totals";
import type { BodyPartSeason, LeagueMonth, LeagueSeason, RecurrenceGap, TeamGame, TeamGameInjury, TeamMonth, TeamMonthBodyPart, TeamPlayer, TeamSeason, Totals } from "./totals";

export const ALL = "all";

// --- Writing numbers ---
export const whole = (value: number) => value.toLocaleString("en-US");
export const oneDecimal = (value: number) => value.toFixed(1);
export const percent = (value: number) => `${value.toFixed(1)}%`;
/** Dollars spent, rounded to the million: -$25M. */
export const millions = (dollars: number) => `-$${whole(Math.round(dollars / 1_000_000))}M`;
/** The same with more detail, for the parts of a total: -$4.1M, or -$123K below a million. */
export const money = (dollars: number) => {
  if (dollars < 500) return "$0";
  return dollars < 999_500 ? `-$${Math.round(dollars / 1000)}K` : `-$${(dollars / 1_000_000).toFixed(1)}M`;
};

// --- Adding up ---
const inSeason = <Row extends { season: string }>(rows: Row[], season: string) =>
  season === ALL ? rows : rows.filter((row) => row.season === season);

const sum = <Row>(rows: Row[], value: (row: Row) => number) =>
  rows.reduce((total, row) => total + value(row), 0);

/** Zero when there is nothing to divide by, so that no page shows NaN. */
const divide = (top: number, bottom: number) => (bottom === 0 ? 0 : top / bottom);

/** The league's injuries, how many were the same one again, and that as a percentage. */
export function leagueShare(rows: LeagueSeason[], season: string) {
  const picked = inSeason(rows, season);
  const injuries = sum(picked, (row) => row.injuries);
  const recurrent = sum(picked, (row) => row.recurrent_injuries);
  return { injuries, recurrent, share: 100 * divide(recurrent, injuries) };
}

// The league's body parts, or one team's.
type PartRow = Pick<BodyPartSeason, "season" | "body_part" | "injuries" | "recurrent_injuries" | "games_lost_to_injury">;

export type PartTotal = {
  part: string; injuries: number; recurrent: number; share: number; gamesLost: number; gamesEach: number;
};

export function partTotals(rows: PartRow[], season: string): PartTotal[] {
  const groups = Map.groupBy(inSeason(rows, season), (row) => row.body_part);
  return [...groups].map(([part, group]) => {
    const injuries = sum(group, (row) => row.injuries);
    const recurrent = sum(group, (row) => row.recurrent_injuries);
    const gamesLost = sum(group, (row) => row.games_lost_to_injury);
    return {
      part, injuries, recurrent, share: 100 * divide(recurrent, injuries),
      gamesLost, gamesEach: divide(gamesLost, injuries),
    };
  });
}

export type TeamTotal = {
  team: string; injuries: number; recurrent: number; gamesLost: number; illness: number; outPerGame: number;
};

export function teamTotals(rows: TeamSeason[], season: string): TeamTotal[] {
  const groups = Map.groupBy(inSeason(rows, season), (row) => row.team);
  return [...groups].map(([team, group]) => {
    const gamesLost = sum(group, (row) => row.games_lost_to_injury);
    return {
      team, gamesLost,
      injuries: sum(group, (row) => row.new_injuries + row.recurrent_injuries),
      recurrent: sum(group, (row) => row.recurrent_injuries),
      illness: sum(group, (row) => row.games_lost_to_illness),
      // One player out of one game is one game missed, so this is how many are out on a usual night.
      outPerGame: divide(gamesLost, sum(group, (row) => row.team_games)),
    };
  });
}

/** Highest first. Names settle a tie, so the order never depends on the files. */
export function rank<Row>(rows: Row[], value: (row: Row) => number, name: (row: Row) => string) {
  return rows.toSorted((a, b) => value(b) - value(a) || name(a).localeCompare(name(b)));
}

/** How many injuries came back in each week, and the percentage that had by then. */
export function weekTotals(rows: RecurrenceGap[], season: string) {
  const picked = inSeason(rows, season);
  const all = sum(picked, (row) => row.recurrent_injuries);
  const last = Math.max(0, ...picked.map((row) => row.weeks_later));
  let soFar = 0;
  // Weeks with none are not in the file, but the chart needs them to keep its spacing.
  return Array.from({ length: last }, (_, i) => {
    const count = sum(picked.filter((row) => row.weeks_later === i + 1), (row) => row.recurrent_injuries);
    soFar += count;
    return { week: i + 1, count, byThen: 100 * divide(soFar, all) };
  });
}

const MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr"];
type MonthRow = Pick<LeagueMonth, "season" | "month" | "team_games" | "games_lost_to_injury">;

/** The rows of each month, October to April. */
function byMonth<Row extends { season: string; month: string }>(rows: Row[], season: string): Row[][] {
  // The files give the first day of the month, such as 2025-10-01. October comes first here.
  const place = (row: Row) => (Number(row.month.slice(5, 7)) + 2) % 12;
  return MONTHS.map((_, i) => inSeason(rows, season).filter((row) => place(row) === i));
}

/** Players out per game in each month. Null for a month without games. */
export function monthTotals(rows: MonthRow[], season: string): (number | null)[] {
  return byMonth(rows, season).map((group) => {
    const games = sum(group, (row) => row.team_games);
    return games === 0 ? null : sum(group, (row) => row.games_lost_to_injury) / games;
  });
}

export type RankedTeam = { team: string; gamesLost: number; place: number };

/**
 * Every team by games missed, highest first. Teams that tie share a place, so two can be 3rd with the
 * next one 5th.
 */
export function rankTeams(rows: TeamMonth[]): RankedTeam[] {
  const teams = [...Map.groupBy(rows, (row) => row.team)]
    .map(([team, group]) => ({ team, gamesLost: sum(group, (row) => row.games_lost_to_injury) }));
  return rank(teams, (row) => row.gamesLost, (row) => row.team)
    .map((row) => ({ ...row, place: 1 + teams.filter((other) => other.gamesLost > row.gamesLost).length }));
}

/** The top ten of those. A tie for 10th lists more than ten, and a team that missed none is left out. */
export const topTen = (rows: TeamMonth[]) =>
  rankTeams(rows).filter((row) => row.place <= 10 && row.gamesLost > 0);

const MONTH_NAMES = ["October", "November", "December", "January", "February", "March", "April"];

export type BodyPartGames = { part: string; injuries: number; gamesLost: number };

/** One game, with a row for each player that an injury kept out of it, key players first, then key reserves. */
export type CalendarGame = TeamGame & { injuries: (TeamGameInjury & { name: string; role: Role })[] };

/** A player who was out that month, with each part of the body that kept them out. */
export type MonthPlayer = { id: string; name: string; role: Role; gamesLost: number; parts: { part: string; gamesLost: number }[] };

export type CalendarMonth = {
  /** The first day, such as 2025-12-01. Empty when all seasons are added together. */
  start: string;
  /** More wins than losses. As many of each is not a winning record. */
  winning: boolean;
  name: string; title: string; record: string; form: string; gamesLost: number; outPerGame: number;
  league: number; bodyParts: BodyPartGames[]; top: RankedTeam[]; mine: RankedTeam;
  /** In the order they were played. Empty when all seasons are added together. */
  games: CalendarGame[];
  /** The one who missed the most games first. Empty when all seasons are added together. */
  players: MonthPlayer[];
  /** Players out in an average game of an average team that month. */
  leaguePerGame: number;
};

/** The games that each part of the body cost, the most first. */
const countParts = (rows: { body_part: string }[]) =>
  rank([...Map.groupBy(rows, (row) => row.body_part)].map(([part, games]) => ({ part, gamesLost: games.length })), (row) => row.gamesLost, (row) => row.part);

type CalendarFiles = Pick<Totals, "teamMonths" | "teamMonthBodyParts" | "teamGames" | "teamGameInjuries" | "teamPlayers">;

/**
 * One team's months for the calendar. A month without games is left out. months has every
 * team, because each month is compared with the games missed by the average team in that same month.
 */
export function calendarMonths(files: CalendarFiles, team: string, season: string): CalendarMonth[] {
  const { teamMonths: months, teamMonthBodyParts: parts } = files;
  const isMine = (row: { team: string }) => row.team === team;
  const roster = new Map(files.teamPlayers.filter((row) => isMine(row) && row.season === season).map((row) => [row.player, row]));
  const injuries = Map.groupBy(files.teamGameInjuries.filter((row) => isMine(row) && roster.has(row.player)).map((row) => {
    const { name, role } = roster.get(row.player)!;
    return { ...row, name, role };
  }).toSorted((a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role)), (row) => row.game_date);
  const schedule = files.teamGames.filter((row) => isMine(row) && row.season === season)
    .map((row) => ({ ...row, injuries: injuries.get(row.game_date) ?? [] }))
    .toSorted((a, b) => a.game_date.localeCompare(b.game_date));
  const monthParts = byMonth(parts.filter(isMine), season);
  return byMonth(months, season).flatMap((everyone, i) => {
    const group = everyone.filter(isMine);
    const games = sum(group, (row) => row.team_games);
    if (games === 0) return [];
    const gamesLost = sum(group, (row) => row.games_lost_to_injury);
    const played = schedule.filter((row) => row.game_date.startsWith(group[0]!.month.slice(0, 7)));
    const wins = sum(group, (row) => row.wins), losses = sum(group, (row) => row.losses);
    return [{
      start: season === ALL ? "" : group[0]!.month,
      name: MONTH_NAMES[i]!,
      title: season === ALL ? `${MONTH_NAMES[i]}, all seasons` : `${MONTH_NAMES[i]} ${group[0]!.month.slice(0, 4)}`,
      record: `${wins}-${losses}`, winning: wins > losses,
      // Five seasons in a row would not be one run of games.
      form: season === ALL ? "" : group.map((row) => row.form).join(""),
      gamesLost, outPerGame: gamesLost / games,
      league: divide(sum(everyone, (row) => row.games_lost_to_injury), new Set(everyone.map((row) => row.team)).size),
      // The one that cost the most games first. All seasons together have a row for each season.
      bodyParts: rank([...Map.groupBy(monthParts[i]!, (row) => row.body_part)].map(([part, rows]) => ({
        part, injuries: sum(rows, (row) => row.injuries), gamesLost: sum(rows, (row) => row.games_lost_to_injury),
      })).filter((row) => row.gamesLost > 0), (row) => row.gamesLost, (row) => row.part),
      top: topTen(everyone),
      mine: rankTeams(everyone).find(isMine)!,
      games: played,
      players: rank([...Map.groupBy(played.flatMap((game) => game.injuries), (row) => row.player)]
        .map(([id, rows]) => ({ id, name: rows[0]!.name, role: rows[0]!.role, gamesLost: rows.length, parts: countParts(rows) })),
      (row) => row.gamesLost, (row) => row.name),
      leaguePerGame: divide(sum(everyone, (row) => row.games_lost_to_injury), sum(everyone, (row) => row.team_games)),
    }];
  });
}

export type TeamCosts = {
  mine: number; league: number; place: number; teams: number;
  /** The average cost of one player missing one game. */
  each: number;
  months: { month: string; cost: number }[];
  /** Every season, whichever one is picked, and what the average team paid in the average season. */
  seasons: { season: string; cost: number }[]; usual: number;
  /** The one that cost the most first. */
  parts: { part: string; gamesLost: number; cost: number }[];
};

/** What one team paid for the games its players missed, next to every other team. */
export function teamCosts(files: Pick<Totals, "about" | "teams" | "teamMonthBodyParts">, team: string, season: string): TeamCosts {
  const isMine = (row: { team: string }) => row.team === team;
  const cost = (rows: TeamMonthBodyPart[]) => sum(rows, (row) => row.salary_lost_to_injury);
  const everyone = files.teamMonthBodyParts;
  const picked = inSeason(everyone, season);
  const rows = picked.filter(isMine);
  const mine = cost(rows);
  // From the list of teams, so that one without an injury still counts in the average.
  const teams = [...new Set(inSeason(files.teams, season).map((row) => row.team))];
  const byTeam = Map.groupBy(picked, (row) => row.team);
  return {
    mine, teams: teams.length,
    league: divide(cost(picked), teams.length),
    place: 1 + teams.filter((other) => cost(byTeam.get(other) ?? []) > mine).length,
    each: divide(mine, sum(rows, (row) => row.games_lost_to_injury)),
    months: byMonth(rows, ALL).map((group, i) => ({ month: MONTH_NAMES[i]!, cost: cost(group) })),
    seasons: files.about.seasons.map((season) => ({ season, cost: cost(inSeason(everyone, season).filter(isMine)) })),
    usual: divide(cost(everyone), files.teams.length),
    parts: rank([...Map.groupBy(rows, (row) => row.body_part)].map(([part, group]) => (
      { part, gamesLost: sum(group, (row) => row.games_lost_to_injury), cost: cost(group) }
    )).filter((row) => row.gamesLost > 0), (row) => row.cost, (row) => row.part),
  };
}

export type RosterPlayer = {
  id: string; name: string; position: string; minutes: number; role: Role; gamesLost: number; cost: number;
  /** Every part of the body that cost a game, the most first. */
  parts: { part: string; gamesLost: number }[];
  /** Every injury that cost a game, in order. */
  injuries: PlayerInjury[];
};

export type PlayerInjury = { part: string; details: string; first: string; last: string; gamesLost: number; recurring: boolean };

// A player can be back for this many team games, and it still counts as the same injury. The same as
// MAX_GAP in the pipeline.
const SAME_INJURY = 5;

/**
 * One player's missed games as injuries. Games out with the same body part and side are one injury,
 * until the player has been back for more than five team games. After that it is a recurring one.
 * games has the dates of the team's games in one season, in order.
 */
export function playerInjuries(rows: TeamGameInjury[], games: string[]): PlayerInjury[] {
  const at = new Map(games.map((date, i) => [date, i]));
  const mine = rows.filter((row) => at.has(row.game_date)).toSorted((a, b) => a.game_date.localeCompare(b.game_date));
  return [...Map.groupBy(mine, (row) => `${row.body_part} ${row.side}`).values()].flatMap((same) => {
    const runs: TeamGameInjury[][] = [];
    for (const row of same) {
      const run = runs.at(-1);
      if (run && at.get(row.game_date)! - at.get(run.at(-1)!.game_date)! - 1 <= SAME_INJURY) run.push(row);
      else runs.push([row]);
    }
    return runs.map((run, i) => ({
      part: run[0]!.body_part, first: run[0]!.game_date, last: run.at(-1)!.game_date, gamesLost: run.length, recurring: i > 0,
      // The reports can change their wording along the way. This is the one used for the most games.
      details: rank([...Map.groupBy(run, (row) => row.injury_details)], ([, games]) => games.length, ([text]) => text)[0]![0],
    }));
  }).toSorted((a, b) => a.first.localeCompare(b.first));
}

/**
 * Everyone on a team, the one who missed the most games first. With all seasons picked, the key players
 * and reserves are the ones of the last season.
 */
export function rosterPlayers(files: Pick<Totals, "about" | "teamPlayers" | "teamGames" | "teamGameInjuries">, team: string, season: string): RosterPlayer[] {
  const isMine = (row: { team: string }) => row.team === team;
  // For each season, because an injury never recurs from one season to the next.
  const schedules = [...Map.groupBy(inSeason(files.teamGames, season).filter(isMine), (row) => row.season).values()]
    .map((games) => games.map((row) => row.game_date).toSorted());
  const dates = new Set(schedules.flat());
  const injuries = Map.groupBy(files.teamGameInjuries.filter((row) => isMine(row) && dates.has(row.game_date)), (row) => row.player);
  const last = season === ALL ? files.about.seasons.at(-1) : season;
  const groups = Map.groupBy(inSeason(files.teamPlayers, season).filter(isMine), (row) => row.player);
  const players = [...groups].map(([id, rows]) => {
    const missed = injuries.get(id) ?? [];
    const newest = rows.reduce((a, b): TeamPlayer => (b.season > a.season ? b : a));
    return {
      id, name: newest.name, position: newest.position, minutes: newest.minutes_per_game,
      role: newest.season === last ? newest.role : "other",
      gamesLost: sum(rows, (row) => row.games_lost_to_injury), cost: sum(rows, (row) => row.salary_lost_to_injury),
      parts: countParts(missed),
      injuries: schedules.flatMap((games) => playerInjuries(missed, games)),
    };
  });
  return rank(players, (row) => row.gamesLost, (row) => row.name);
}

/** Twenty teams can share 6th place. Then the list ends before them, or it would not be a top ten. */
function withoutLongTie<Row extends { place: number }>(rows: Row[]) {
  const short = rows.filter((row) => row.place < rows.at(-1)!.place);
  return rows.length > 12 && short.length > 0 ? short : rows;
}

export type StatRow = { team: string; value: number; place: number };

/** One stat of a team, with its place among all teams, the average team and the top ten. */
export type TeamStat = { name: string; mine: StatRow; league: number; top: StatRow[] };

export type TeamStats = {
  gamesLost: TeamStat; injuries: TeamStat; topMonths: TeamStat;
  outPerGame: number;
  parts: PartTotal[];
  /** Every month the team played in, in order. */
  months: { title: string; gamesLost: number; place: number }[];
};

/** The stats at the top of a team's page that open, with what their details show. */
export function teamStats(files: Pick<Totals, "teams" | "teamMonths" | "teamBodyParts">, team: string, season: string): TeamStats {
  const all = teamTotals(files.teams, season);
  const stat = (name: string, value: (team: string) => number): TeamStat => {
    const rows = all.map((row) => ({ team: row.team, value: value(row.team) }));
    const ranked = rank(rows, (row) => row.value, (row) => row.team)
      .map((row) => ({ ...row, place: 1 + rows.filter((other) => other.value > row.value).length }));
    return {
      name, mine: ranked.find((row) => row.team === team)!,
      league: divide(sum(rows, (row) => row.value), rows.length),
      top: withoutLongTie(ranked.filter((row) => row.place <= 10 && row.value > 0)),
    };
  };
  const total = (key: "gamesLost" | "injuries") => (team: string) => all.find((row) => row.team === team)![key];
  const played = inSeason(files.teamMonths, season).filter((row) => row.team_games > 0);
  const months = [...Map.groupBy(played, (row) => row.month)]
    .toSorted(([a], [b]) => a.localeCompare(b)).map(([month, rows]) => ({ month, ranked: rankTeams(rows) }));
  return {
    gamesLost: stat("Games missed", total("gamesLost")),
    injuries: stat("Injuries", total("injuries")),
    topMonths: stat("Top 10 months", (team) => months.filter(({ ranked }) => (
      ranked.some((row) => row.team === team && row.place <= 10 && row.gamesLost > 0))).length),
    outPerGame: all.find((row) => row.team === team)!.outPerGame,
    parts: partTotals(files.teamBodyParts.filter((row) => row.team === team), season),
    months: months.flatMap(({ month, ranked }) => {
      const row = ranked.find((row) => row.team === team);
      const title = `${MONTH_NAMES[(Number(month.slice(5, 7)) + 2) % 12]} ${month.slice(0, 4)}`;
      return row ? [{ title, gamesLost: row.gamesLost, place: row.place }] : [];
    }),
  };
}
