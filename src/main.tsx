import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import about from "totals/about.json";
import bodyParts from "totals/body-parts.json";
import leagueMonths from "totals/league-months.json";
import leagueSeasons from "totals/league-seasons.json";
import recurrenceGaps from "totals/recurrence-gaps.json";
import teamBodyParts from "totals/team-body-parts.json";
import teamGameInjuries from "totals/team-game-injuries.json";
import teamGames from "totals/team-games.json";
import teamMonthBodyParts from "totals/team-month-body-parts.json";
import teamMonths from "totals/team-months.json";
import teamPlayers from "totals/team-players.json";
import teamResults from "totals/team-results.json";
import teams from "totals/teams.json";
import { App } from "./App";
import type { TeamGame, TeamPlayer, TeamResult } from "./totals";
import "./styles.css";
import "./sleek.css";

const totals = { about, leagueSeasons, leagueMonths, recurrenceGaps, bodyParts, teams, teamMonths, teamMonthBodyParts, teamGames: teamGames as TeamGame[], teamGameInjuries, teamPlayers: teamPlayers as TeamPlayer[], teamBodyParts, teamResults: teamResults as TeamResult[] };

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App totals={totals} />
  </StrictMode>,
);
