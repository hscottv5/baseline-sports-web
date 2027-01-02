// What every heading on the site means. The pages keep their headings short, and explain them here.
export const GLOSSARY = "glossary";

export function openGlossary() {
  (document.getElementById(GLOSSARY) as HTMLDialogElement).showModal();
}

export const TERMS: { title: string; terms: [term: string, meaning: string][] }[] = [
  {
    title: "Games and injuries",
    terms: [
      ["Games missed", "One injured player out of one game is one game missed. Two players out of the same game count as two. Regular season only, and illness is not counted."],
      ["Injuries", "Every injury that cost a player at least one game. If a player was traded while hurt, it can count for both teams."],
      ["Games per injury", "Games missed divided by injuries, so how long a usual injury keeps a player out."],
      ["Players out per game", "How many injured players a team is missing in an average game. It counts everyone who is out, not only new injuries."],
      ["Top 10 months", "The months in which the team was among the ten with the most games missed."],
      ["Worst month", "The month in which the team ranked highest for games missed."],
      ["Key player (KP)", "One of the five players on the team with the most minutes per game that season. With all seasons picked, it goes by the last one."],
      ["Key reserve (KR)", "One of the next three, 6th to 8th in minutes per game."],
      ["Top injury", "The body area that cost the player the most games. +2 means that two other areas cost games too. A missed game counts once, under the injury that the report gives for it. If it names two, the first one counts."],
      ["Side", "Left or right. NA means that the injury report doesn't say."],
    ],
  },
  {
    title: "Recurring injuries",
    terms: [
      ["Recurring injury", "The same body part, on the same side, hurt again in the same season. Also called a re-aggravation. It is not counted as a new injury, and an illness never recurs."],
      ["Recurring rate", "The share of all injuries that are recurring."],
      ["Return time", "The weeks from when an injury was last listed to when it came back. One that is back within five team games counts as the same injury, so the first weeks are low."],
    ],
  },
  {
    title: "Cost",
    terms: [
      ["Cost of games missed", "Each player's salary / 82 x the games they missed to injury, added up for the team."],
      ["Cost per game", "The total cost divided by the games missed, so what one missed game costs on average."],
      ["Cost rank", "The team's place among all teams. 1st has the highest cost."],
    ],
  },
  {
    title: "Averages, ranks and colors",
    terms: [
      ["League average", "What the average team has in the same month or season. A dashed orange line marks it. In a chart of every season, it is the average of all of them."],
      ["Red and green numbers", "Red is the league average or more. Green is less."],
      ["Rank", "The small oval beside a number. 1st has the most, or the highest cost. The top 10 is red, 11th to 19th is orange, and 20th to 30th is green."],
    ],
  },
  {
    title: "Calendar",
    terms: [
      ["Winning record", "More wins than losses. A month with as many of each counts as an L. With all seasons picked, the same month of every season is added together."],
      ["Game days", "The lit days are games: green for a win, red for a loss. Off days are grey."],
      ["First 5 and Last 5", "The first and the last five games of a month, in the order they were played."],
      ["Trade deadline", "The last day of the season on which teams can trade. A dashed line and a dashed ring mark it."],
    ],
  },
];
