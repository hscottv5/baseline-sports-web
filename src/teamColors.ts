import type { CSSProperties } from "react";

// Two colours for each team, for the small strips that say whose page or game it is. They are picked to
// show on black, so a team that wears black or a very dark blue has its lighter colour here.
const COLORS: Record<string, [string, string]> = {
  ATL: ["#e03a3e", "#c1d32f"], BKN: ["#ffffff", "#8a8d8f"], BOS: ["#008348", "#bb9753"], CHA: ["#00788c", "#5a4a9c"],
  CHI: ["#ce1141", "#ffffff"], CLE: ["#a3214b", "#fdbb30"], DAL: ["#0064b1", "#b8c4ca"], DEN: ["#fec524", "#3a6ea5"],
  DET: ["#c8102e", "#1d42ba"], GSW: ["#1d58b8", "#ffc72c"], HOU: ["#ce1141", "#c4ced4"], IND: ["#fdbb30", "#3566a8"],
  LAC: ["#c8102e", "#1d62c9"], LAL: ["#fdb927", "#7a3ba8"], MEM: ["#5d76a9", "#f5b112"], MIA: ["#b5123f", "#f9a01b"],
  MIL: ["#1f7a44", "#eee1c6"], MIN: ["#236192", "#78be20"], NOP: ["#c8102e", "#b4975a"], NYK: ["#006bb6", "#f58426"],
  OKC: ["#007ac1", "#ef3b24"], ORL: ["#0077c0", "#c4ced4"], PHI: ["#006bb6", "#ed174c"], PHX: ["#e56020", "#6b3fa0"],
  POR: ["#e03a3e", "#ffffff"], SAC: ["#6f3fa8", "#8a9499"], SAS: ["#c4ced4", "#6f777c"], TOR: ["#ce1141", "#b4975a"],
  UTA: ["#ffffff", "#7a4bb0"], WAS: ["#e31837", "#2f62a8"],
};

/** The colours as variables for the style sheet, which draws the strip. */
export function teamStrip(team: string, other?: string) {
  const [one = "#f47230", two = "#c4c4c4"] = COLORS[team] ?? [];
  return { "--one": one, "--two": other ? COLORS[other]?.[0] ?? two : two } as CSSProperties;
}
