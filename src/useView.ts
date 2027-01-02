// The menu and the layers under it. Every page has its own address, such as #teams, #team-BOS or
// #player-sample, so links and the Back button work.
import { useEffect, useState } from "react";

export const VIEWS = {
  teams: "Teams",
  "re-aggravations": "Re-aggravations",
  league: "League",
  "body-parts": "Body parts",
  players: "Players",
} as const;
export type View = keyof typeof VIEWS;

// team is the one whose report is open, or was open last: a player's page leads back to it.
export type Place = { view: View; team: string | null; layer: 1 | 2 | 3 };

export function readPlace(hash: string, teams: string[], before: string | null = null): Place {
  const name = hash.replace("#", "");
  const team = name.startsWith("team-") ? name.slice("team-".length) : null;
  if (team && teams.includes(team)) return { view: "teams", team, layer: 2 };
  if (name === "player-sample") return { view: "teams", team: before, layer: 3 };
  return { view: Object.hasOwn(VIEWS, name) ? (name as View) : "teams", team: null, layer: 1 };
}

export function usePlace(teams: string[]) {
  const [place, setPlace] = useState(() => readPlace(window.location.hash, teams));
  useEffect(() => {
    const follow = () => setPlace((old) => readPlace(window.location.hash, teams, old.team));
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [teams]);
  return place;
}
