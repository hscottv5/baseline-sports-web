// The shape of the files that `baseline export` saves in the baseline-sports repo.
//
// The build checks the files against this (see checkTotals.ts). A strict object allows no other
// field, so the build stops if the two repos disagree, or if something extra slipped in.
import { z } from "zod";

const season = z.string().regex(/^\d{4}-\d{2}$/);
const count = z.int().nonnegative();
const rate = z.number().nonnegative();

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
};

// The same shapes as TypeScript types, for the pages.
export type About = z.infer<typeof files.about>;
export type LeagueSeason = z.infer<(typeof files)["league-seasons"]>[number];
