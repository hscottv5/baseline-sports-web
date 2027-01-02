// The made-up files, all together.
import type { TeamGame, TeamPlayer, TeamResult } from "../../src/totals";
import about from "../../sample/about.json" with { type: "json" };
import bodyParts from "../../sample/body-parts.json" with { type: "json" };
import leagueMonths from "../../sample/league-months.json" with { type: "json" };
import leagueSeasons from "../../sample/league-seasons.json" with { type: "json" };
import recurrenceGaps from "../../sample/recurrence-gaps.json" with { type: "json" };
import teamBodyParts from "../../sample/team-body-parts.json" with { type: "json" };
import teamGameInjuries from "../../sample/team-game-injuries.json" with { type: "json" };
import teamGames from "../../sample/team-games.json" with { type: "json" };
import teamMonthBodyParts from "../../sample/team-month-body-parts.json" with { type: "json" };
import teamMonths from "../../sample/team-months.json" with { type: "json" };
import teamPlayers from "../../sample/team-players.json" with { type: "json" };
import teamResults from "../../sample/team-results.json" with { type: "json" };
import teams from "../../sample/teams.json" with { type: "json" };

export const sample = { about, bodyParts, leagueMonths, leagueSeasons, recurrenceGaps, teams, teamMonths, teamMonthBodyParts, teamGames: teamGames as TeamGame[], teamGameInjuries, teamPlayers: teamPlayers as TeamPlayer[], teamBodyParts, teamResults: teamResults as TeamResult[] };
