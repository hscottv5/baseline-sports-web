import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import about from "totals/about.json";
import leagueSeasons from "totals/league-seasons.json";
import { App } from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App about={about} leagueSeasons={leagueSeasons} />
  </StrictMode>,
);
