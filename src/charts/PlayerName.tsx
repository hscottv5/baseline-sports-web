// A player's name, with a small KP beside it for a key player and KR for a key reserve.
import type { Role } from "../totals";

const MARKS = { key_player: ["KP", "Key player"], key_reserve: ["KR", "Key reserve"], other: null } as const;

export function PlayerName({ name, role }: { name: string; role: Role }) {
  const mark = MARKS[role];
  return <span className="player-name">{name}{mark && <> <abbr className={`mark ${mark[0].toLowerCase()}`} title={mark[1]}>{mark[0]}</abbr></>}</span>;
}
