// One team's season as a calendar: a box for each month and its days. A month or a game opens to show
// its details.
import { Fragment, type ReactNode, type Ref, useImperativeHandle, useRef, useState } from "react";
import { ordinal, rankColour } from "../findings";
import { ALL, oneDecimal, whole, type CalendarGame, type CalendarMonth } from "../numbers";
import { openGlossary } from "../glossary";
import { teamStrip } from "../teamColors";
import { teamName } from "../teamNames";
import { BarList } from "./BarList";
import { Mannequin } from "./Mannequin";
import { PlayerName } from "./PlayerName";
import { Slide, type Panel } from "./Slide";

// Red at the league average or above it, and green below it.
const colour = (month: CalendarMonth) => (month.gamesLost >= month.league ? "high" : "low");

/**
 * Wins and losses in the order they were played, first game on the left. With ten games or more, the
 * first five and the last five are outlined and labelled.
 */
function Form({ form }: { form: string }) {
  const parts = form.length < 10 ? [{ games: form, label: "" }] : [
    { games: form.slice(0, 5), label: "First 5" },
    { games: form.slice(5, -5), label: "" },
    { games: form.slice(-5), label: "Last 5" },
  ].filter(({ games }) => games !== "");
  return (
    <span className="form" role="img" aria-label={`Results in order: ${[...form].join(" ")}`}>
      {parts.map(({ games, label }, i) => (
        <span key={i}>
          {label && <small>{label}</small>}
          <span className={label ? "games five" : "games"}>
            {[...games].map((result, i) => <i key={i} className={result === "W" ? "win" : "loss"}>{result}</i>)}
          </span>
        </span>
      ))}
    </span>
  );
}

/** Who was out that month and with what, the one who missed the most games first. */
function PlayerTable({ month }: { month: CalendarMonth }) {
  const count = month.players.length;
  return (
    <div className="month-injuries">
      <h3><strong>{whole(count)}</strong> {count === 1 ? "Player" : "Players"} out</h3>
      {count > 0 && (
        <div className="rows" tabIndex={0} role="region" aria-label={`Players out, ${month.title}`}>
          <table>
            <thead><tr><th scope="col">Player</th><th scope="col">Injury</th><th scope="col">Games missed</th></tr></thead>
            <tbody>
              {/* A player with more than one injury is named once, beside all of them. */}
              {month.players.flatMap((row) => row.parts.map(({ part, gamesLost }, i) => (
                <tr key={row.id + part} className={i < row.parts.length - 1 ? "more-below" : undefined}>
                  {i === 0 && <th scope="rowgroup" rowSpan={row.parts.length}><PlayerName name={row.name} role={row.role} /></th>}
                  <td><span><Mannequin part={part} />{part}</span></td><td>{whole(gamesLost)}</td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** The same for all seasons together: the parts of the body, the one that cost the most games first. */
function InjuryTable({ month }: { month: CalendarMonth }) {
  const count = month.bodyParts.reduce((total, row) => total + row.injuries, 0);
  return (
    <div className="month-injuries">
      <h3><strong>{whole(count)}</strong> {count === 1 ? "Injury" : "Injuries"}</h3>
      {count > 0 && (
        <div className="rows" tabIndex={0} role="region" aria-label={`Injuries, ${month.title}`}>
          <table>
            <thead><tr><th scope="col">Injury</th><th scope="col">Games missed</th></tr></thead>
            <tbody>
              {month.bodyParts.map((row) => (
                <tr key={row.part}><td><span><Mannequin part={row.part} />{row.part}</span></td><td>{whole(row.gamesLost)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Details({ month, team }: { month: CalendarMonth; team: string }) {
  // Outside the top ten, the team gets its own row below it.
  const inTop = month.top.some((row) => row.team === team);
  return (
    <>
      <div className="details-head" style={teamStrip(team)}>
        <p className="month-record"><b>{month.record}</b> record</p>
        {month.form && <p className="bubble"><Form form={month.form} /></p>}
      </div>
      <div className="month-middle">
        <div className="month-top">
          <h3><strong className={rankColour(month.mine.place)}>{ordinal(month.mine.place)}</strong> Top 10 teams</h3>
          <div className="chart-card">
            <BarList
              label={`Top 10 teams by games missed, ${month.title}`} highlighted={team}
              line={{ value: month.league, text: oneDecimal(month.league) }} link={(key) => `#team-${key}`}
              rows={(inTop ? month.top : [...month.top, month.mine]).map((row) => ({
                key: row.team, name: teamName(row.team), place: row.place, value: row.gamesLost, text: whole(row.gamesLost),
                apart: !inTop && row === month.mine ? colour(month) : undefined,
              }))}
            />
          </div>
        </div>
        {month.start ? <PlayerTable month={month} /> : <InjuryTable month={month} />}
      </div>
      <dl>
        <div><dt>Games missed</dt><dd className={colour(month)}>{whole(month.gamesLost)}</dd></div>
        <div><dt>League average</dt><dd className="average">{oneDecimal(month.league)}</dd></div>
        <div><dt>Players out per game</dt><dd>{oneDecimal(month.outPerGame)}</dd></div>
      </dl>
    </>
  );
}

/** Such as "Friday, December 5, 2025", or shorter. */
const day = (date: string, options: Intl.DateTimeFormatOptions) => (
  new Date(date).toLocaleDateString("en-US", { ...options, timeZone: "UTC" }));
const fullDate = (date: string) => day(date, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
const against = (game: CalendarGame) => `${game.result === "W" ? "Won against" : "Lost to"} ${teamName(game.opponent)}`;
const out = (count: number) => `${whole(count)} ${count === 1 ? "player" : "players"} out`;

/** One game: when it was, how it ended, and the injury of each player who missed it. */
function GameDetails({ game, month, team }: { game: CalendarGame; month: CalendarMonth; team: string }) {
  const count = game.injuries.length;
  return (
    <>
      {/* The strip on top has a colour of each team. */}
      <div className="details-head" style={teamStrip(team, game.opponent)}>
        <p className="month-record game-date"><b>{fullDate(game.game_date)}</b> {game.game_time} ET</p>
        <p className="bubble game-result">
          <b className={game.result === "W" ? "win" : "loss"}>{game.result}</b> {against(game)}, {game.is_home ? "at home" : "away"}
        </p>
      </div>
      <div className="month-middle game-middle">
        <div className="month-injuries">
          <h3><strong>{whole(count)}</strong> {count === 1 ? "Player" : "Players"} out</h3>
          {count > 0 && (
            <div className="rows" tabIndex={0} role="region" aria-label={`Injuries, ${fullDate(game.game_date)}`}>
              <table>
                <thead><tr><th scope="col">Player</th><th scope="col">Injury</th><th scope="col">Side</th><th scope="col">Injury details</th></tr></thead>
                <tbody>
                  {game.injuries.map((row, i) => (
                    <tr key={i}><td><PlayerName name={row.name} role={row.role} /></td><td><span><Mannequin part={row.body_part} />{row.body_part}</span></td><td>{row.side}</td><td>{row.injury_details}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      <dl>
        <div><dt>Players out</dt><dd className={count >= month.leaguePerGame ? "high" : "low"}>{whole(count)}</dd></div>
        <div><dt>League average</dt><dd className="average">{oneDecimal(month.leaguePerGame)}</dd></div>
      </dl>
    </>
  );
}

/** What can be opened: a month by its name, or a game by its date, such as 2025-12-05. */
function find(months: CalendarMonth[], key: string) {
  const month = months.find((month) => month.name === key || month.games.some((game) => game.game_date === key));
  return month && { month, game: month.games.find((game) => game.game_date === key), place: months.indexOf(month) };
}
type Found = NonNullable<ReturnType<typeof find>>;

const title = ({ month, game }: Found) => (game ? fullDate(game.game_date) : month.title);
const contents = ({ month, game }: Found, team: string): ReactNode => (
  game ? <GameDetails game={game} month={month} team={team} /> : <Details month={month} team={team} />);

// The month it is placed under. It stays there while its row shows one thing after another.
type MonthPanel = Panel & { anchor: string };

type DaysProps = { month: CalendarMonth; deadline: string | undefined; open: string; onPick: (date: string) => void };

/**
 * The month as a page of a calendar, Sunday first. A day with a game is a button, green for a win and
 * red for a loss. The other days are grey, and the day of the trade deadline has a dashed ring.
 */
function Days({ month, deadline, open, onPick }: DaysProps) {
  const first = new Date(month.start);
  const count = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return (
    <div className="days">
      <div className="weekdays" aria-hidden="true">{[..."SMTWTFS"].map((name, i) => <i key={i} data-day={name} />)}</div>
      <div className="dates">
        {Array.from({ length: count }, (_, i) => {
          const date = `${month.start.slice(0, 8)}${String(i + 1).padStart(2, "0")}`;
          const game = month.games.find((game) => game.game_date === date);
          const ring = deadline === `${month.name} ${i + 1}` ? " deadline-day" : "";
          const style = i === 0 ? { gridColumnStart: first.getUTCDay() + 1 } : undefined;
          // The style sheet writes the grey days, because a screen reader only needs the games.
          if (!game) return <i key={date} className={`off${ring}`} data-day={i + 1} style={style} />;
          return (
            <button key={date} type="button" className={`${game.result === "W" ? "won" : "lost"}${ring}`} style={style}
              aria-expanded={open === date} onClick={() => onPick(date)}
              aria-label={`${day(date, { weekday: "short", month: "short", day: "numeric" })}: ${against(game)}, ${out(game.injuries.length)}`}>
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// The day of the trade deadline in each season, from NBA.com.
const DEADLINES: Record<string, string> = {
  "2021-22": "February 10", "2022-23": "February 9", "2023-24": "February 8", "2024-25": "February 6", "2025-26": "February 5",
};

/** What the rest of the page can ask of the calendar: to open a month and go to it. */
export type CalendarHandle = { show: (month: string) => void };

type CalendarProps = { months: CalendarMonth[]; team: string; season: string; hint: string; ref?: Ref<CalendarHandle> };

export function MonthCalendar({ months, team, season, hint, ref }: CalendarProps) {
  const [open, setOpen] = useState("");
  const [panels, setPanels] = useState<MonthPanel[]>([]);
  const nextId = useRef(0);
  const box = useRef<HTMLDivElement>(null);

  const pick = (item: string) => {
    if (open === item) return setOpen("");
    setOpen(item);
    const now = find(months, item)!, before = find(months, open);
    const grid = box.current!;
    const top = (found: Found | undefined) => grid.querySelectorAll<HTMLElement>(".month")[found?.place ?? -1]?.offsetTop;
    if (before && top(before) === top(now)) {
      // In the same row, the details slide sideways, from the side where the new one is. A month comes
      // before its own games.
      const later = now.place === before.place ? (now.game?.game_date ?? "") > (before.game?.game_date ?? "") : now.place > before.place;
      const height = grid.querySelector<HTMLElement>(".slide.open")?.offsetHeight;
      return setPanels(panels.map((panel) => (
        panel.item === open ? { ...panel, item, leaving: open, from: later ? "right" : "left", height } : panel)));
    }
    // In another row, the details slide open there. If they are still sliding shut, they turn back.
    if (panels.some((panel) => panel.item === item)) return;
    nextId.current += 1;
    setPanels([...panels, { id: nextId.current, anchor: now.month.name, item }]);
  };

  useImperativeHandle(ref, () => ({
    show(name) {
      const card = box.current!.querySelectorAll<HTMLElement>(".month")[months.findIndex((month) => month.name === name)]!;
      // Details above the month are about to slide shut, which moves it up by their height.
      const top = card.getBoundingClientRect().top;
      const above = [...box.current!.querySelectorAll<HTMLElement>(".slide")]
        .filter((slide) => slide.getBoundingClientRect().top < top).reduce((sum, slide) => sum + slide.offsetHeight, 0);
      if (open !== name) pick(name);
      card.querySelector("button")!.focus({ preventScroll: true });
      // Right under the menu, which stays on top.
      const menu = document.querySelector("header")!.offsetHeight + 12;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: window.scrollY + top - above - menu, behavior: still ? "auto" : "smooth" });
    },
  }));

  return (
    <div className="calendar">
      <div className="calendar-head">
        <h2 id="months-title">Games missed by month</h2>
        <p>{season === ALL ? "All regular seasons" : `${season} regular season`}</p>
      </div>
      <div className="calendar-grid" ref={box}>
        {months.map((month) => (
          <Fragment key={month.name}>
            {/* Every deadline was in early February, so the line goes just before that month. */}
            {month.name === "February" && (
              <p className="deadline"><span>Trade deadline, {DEADLINES[season] ?? "early February"}</span></p>
            )}
            <div className={find(months, open)?.month === month ? "month open" : "month"}>
              <button type="button" className="month-button" aria-expanded={open === month.name}
                aria-label={`${month.start ? month.title : month.name} ${whole(month.gamesLost)} ${ordinal(month.mine.place)} most games missed`}
                onClick={() => pick(month.name)}>
                <strong>
                  {month.name}{month.start && <> <b>{month.start.slice(0, 4)}</b></>}{" "}
                  <em><span className={colour(month)}>{whole(month.gamesLost)}</span> <small className={rankColour(month.mine.place)}>{ordinal(month.mine.place)}</small></em>
                </strong>
              </button>
              {/* All seasons together are not one month of one year, so they have no dates. */}
              {month.start && <Days month={month} deadline={DEADLINES[season]} open={open} onPick={pick} />}
            </div>
            {/* It takes the whole row under its month, and the months after it move up beside it. */}
            {panels.filter((panel) => panel.anchor === month.name).map((panel) => (
              <Slide key={panel.id} panel={panel} open={open === panel.item}
                show={(item) => {
                  const found = find(months, item);
                  return found && { title: title(found), body: contents(found, team) };
                }}
                onShut={() => setPanels((now) => now.filter((other) => other.id !== panel.id))}
                onLeft={() => setPanels((now) => now.map((other) => (
                  other.id === panel.id ? { ...other, leaving: undefined } : other)))} />
            ))}
          </Fragment>
        ))}
        <div className="blank">
          <p>{hint}</p>
          <p><button type="button" className="more" onClick={openGlossary}>What the colors mean</button></p>
        </div>
      </div>
    </div>
  );
}
