// A team's record and how its season ended, in words.
import { ALL } from "./numbers";
import type { TeamResult } from "./totals";

const ENDINGS: Record<TeamResult["postseason"], { short: string; long: string }> = {
  missed: { short: "missed playoffs", long: "Missed the playoffs" },
  play_in: { short: "missed playoffs", long: "Missed the playoffs, out in the play-in" },
  first_round: { short: "first round", long: "Made the playoffs, out in the first round" },
  conference_semifinals: { short: "conf. semifinals", long: "Made the playoffs, out in the conference semifinals" },
  conference_finals: { short: "conf. finals", long: "Made the playoffs, out in the conference finals" },
  finals: { short: "lost the Finals", long: "Made the playoffs, lost the NBA Finals" },
  champion: { short: "champions", long: "Won the championship" },
};

const missed = (row: TeamResult) => row.postseason === "missed" || row.postseason === "play_in";

export function describeResult(rows: TeamResult[], team: string, season: string) {
  const mine = rows.filter((row) => row.team === team && (season === ALL || row.season === season));
  const total = (key: "wins" | "losses") => mine.reduce((sum, row) => sum + row[key], 0);
  const record = `${total("wins")}-${total("losses")}`;
  if (season !== ALL && mine[0]) return { record, ...ENDINGS[mine[0].postseason] };
  const made = mine.filter((row) => !missed(row)).length;
  return {
    record,
    short: `playoffs ${made} of ${mine.length}`,
    long: `Made the playoffs in ${made} of ${mine.length} seasons`,
  };
}
