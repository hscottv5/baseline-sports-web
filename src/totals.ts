// The shape of the files that `baseline export` saves in the baseline-sports repo.
//
// The build checks the files against this (see checkTotals.ts). A strict object allows no other
// field, so the build stops if the two repos disagree, or if something extra slipped in.
import { z } from "zod";

const season = z.string().regex(/^\d{4}-\d{2}$/);
const count = z.int().nonnegative();
const rate = z.number().nonnegative();

// How a season ended, from worst to best.
export const POSTSEASON = [
  "missed", "play_in", "first_round", "conference_semifinals", "conference_finals", "finals", "champion",
] as const;

// The players a team uses most come first.
export const ROLES = ["key_player", "key_reserve", "other"] as const;
export type Role = (typeof ROLES)[number];

export const files = {
  about: z.strictObject({ made_up: z.boolean(), seasons: z.array(season).min(1) }),
  "league-seasons": z.array(z.strictObject({
    season,
    team_games: count,
    injuries: count,
    new_injuries: count,
    recurrent_injuries: count,
    recurrent_injury_percent: rate.max(100).nullable(),
    games_lost_to_injury: count,
    games_lost_to_new_injuries: count,
    games_lost_to_recurrent_injuries: count,
    injury_games_lost_per_team_game: rate,
    games_lost_per_new_injury: rate.nullable(),
    games_lost_per_recurrent_injury: rate.nullable(),
  })).min(1),
  "league-months": z.array(z.strictObject({
    season,
    month: z.iso.date(),
    team_games: count,
    games_lost_to_injury: count,
    injury_games_lost_per_team_game: rate,
  })),
  "recurrence-gaps": z.array(z.strictObject({
    season,
    weeks_later: count,
    recurrent_injuries: count,
  })),
  "body-parts": z.array(z.strictObject({
    season,
    body_part: z.string(),
    injuries: count,
    new_injuries: count,
    recurrent_injuries: count,
    games_lost_to_injury: count,
    games_lost_per_injury: rate,
  })),
  teams: z.array(z.strictObject({
    season,
    team: z.string().regex(/^[A-Z]{3}$/),
    team_games: count,
    new_injuries: count,
    recurrent_injuries: count,
    games_lost_to_injury: count,
    games_lost_to_illness: count,
    injury_games_lost_per_team_game: rate,
    illness_games_lost_per_team_game: rate,
  })),
  "team-months": z.array(z.strictObject({
    season,
    team: z.string().regex(/^[A-Z]{3}$/),
    month: z.iso.date(),
    team_games: count,
    games_lost_to_injury: count,
    wins: count,
    losses: count,
    // Each game in the order it was played, such as WWLW.
    form: z.string().regex(/^[WL]*$/),
  }).refine((row) => row.form.length === row.wins + row.losses, "form and record disagree")),
  // The injuries that kept a player out in that month, counted for each part of the body.
  "team-month-body-parts": z.array(z.strictObject({
    season,
    team: z.string().regex(/^[A-Z]{3}$/),
    month: z.iso.date(),
    body_part: z.string(),
    injuries: count,
    games_lost_to_injury: count,
    // What the team paid for those games, in dollars: each player's salary / 82 x the games missed.
    salary_lost_to_injury: count,
  })),
  // One row for each game of each team.
  "team-games": z.array(z.strictObject({
    season,
    team: z.string().regex(/^[A-Z]{3}$/),
    game_date: z.iso.date(),
    /** In New York time, such as 7:30 PM. */
    game_time: z.string(),
    opponent: z.string().regex(/^[A-Z]{3}$/),
    is_home: z.boolean(),
    result: z.enum(["W", "L"]),
  })),
  // One row for each player that an injury kept out of a game. player is an id from team-players.
  "team-game-injuries": z.array(z.strictObject({
    team: z.string().regex(/^[A-Z]{3}$/),
    game_date: z.iso.date(),
    player: z.string(),
    body_part: z.string(),
    side: z.string(),
    injury_details: z.string(),
  })),
  // Everyone on a team in a season. A player who was traded has a row for each team.
  "team-players": z.array(z.strictObject({
    season,
    team: z.string().regex(/^[A-Z]{3}$/),
    player: z.string(),
    name: z.string(),
    position: z.string(),
    minutes_per_game: rate,
    // By minutes per game: the first five on the team are key players, and the next three key reserves.
    role: z.enum(ROLES),
    games_lost_to_injury: count,
    salary_lost_to_injury: count,
  })),
  // A team's injuries in a season, for each part of the body. An injury that lasts two months is one here.
  "team-body-parts": z.array(z.strictObject({
    season,
    team: z.string().regex(/^[A-Z]{3}$/),
    body_part: z.string(),
    injuries: count,
    new_injuries: count,
    recurrent_injuries: count,
    games_lost_to_injury: count,
  })),
  "team-results": z.array(z.strictObject({
    season,
    team: z.string().regex(/^[A-Z]{3}$/),
    wins: count,
    losses: count,
    postseason: z.enum(POSTSEASON),
  })),
};

// The same shapes as TypeScript types, for the pages.
export type About = z.infer<typeof files.about>;
export type LeagueSeason = z.infer<(typeof files)["league-seasons"]>[number];
export type LeagueMonth = z.infer<(typeof files)["league-months"]>[number];
export type RecurrenceGap = z.infer<(typeof files)["recurrence-gaps"]>[number];
export type BodyPartSeason = z.infer<(typeof files)["body-parts"]>[number];
export type TeamSeason = z.infer<(typeof files)["teams"]>[number];
export type TeamMonth = z.infer<(typeof files)["team-months"]>[number];
export type TeamMonthBodyPart = z.infer<(typeof files)["team-month-body-parts"]>[number];
export type TeamGame = z.infer<(typeof files)["team-games"]>[number];
export type TeamGameInjury = z.infer<(typeof files)["team-game-injuries"]>[number];
export type TeamPlayer = z.infer<(typeof files)["team-players"]>[number];
export type TeamBodyPart = z.infer<(typeof files)["team-body-parts"]>[number];
export type TeamResult = z.infer<(typeof files)["team-results"]>[number];

// Every file together, as the pages get them.
export type Totals = {
  about: About;
  leagueSeasons: LeagueSeason[];
  leagueMonths: LeagueMonth[];
  recurrenceGaps: RecurrenceGap[];
  bodyParts: BodyPartSeason[];
  teams: TeamSeason[];
  teamMonths: TeamMonth[];
  teamMonthBodyParts: TeamMonthBodyPart[];
  teamGames: TeamGame[];
  teamGameInjuries: TeamGameInjury[];
  teamPlayers: TeamPlayer[];
  teamBodyParts: TeamBodyPart[];
  teamResults: TeamResult[];
};
