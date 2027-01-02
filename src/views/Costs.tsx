// What the games missed to injury cost one team. The cost button at the top of the page slides it open.
import { BarList } from "../charts/BarList";
import { Mannequin } from "../charts/Mannequin";
import { ordinal, rankColour } from "../findings";
import { ALL, money, whole, type TeamCosts } from "../numbers";

export function Costs({ costs, name, season }: { costs: TeamCosts; name: string; season: string }) {
  const worst = Math.max(...costs.months.map((row) => row.cost));
  return (
    <div className="costs">
      <dl className="figures ovals">
        <div><dt>Total cost</dt><dd className="high">{money(costs.mine)}</dd></div>
        <div><dt>League average</dt><dd className="average">{money(costs.league)}</dd></div>
        <div><dt>Cost rank</dt><dd><span className={rankColour(costs.place)}>{ordinal(costs.place)}</span> <small>of {costs.teams}</small></dd></div>
        <div><dt>Cost per game</dt><dd>{money(costs.each)}</dd></div>
      </dl>
      <div className="month-middle cost-cards">
        <div className="month-top">
          <h3>Cost by month</h3>
          <div className="chart-card">
            <BarList
              label={`${name}: cost by month`}
              // The month that cost the most is the red one.
              highlighted={worst > 0 ? costs.months.find((row) => row.cost === worst)?.month : undefined}
              rows={costs.months.map(({ month, cost }) => ({ key: month, name: month, value: cost, text: money(cost) }))}
            />
          </div>
          <h3>Cost by season</h3>
          <div className="chart-card">
            <BarList
              label={`${name}: cost by season`} highlighted={season === ALL ? undefined : season}
              line={{ value: costs.usual, text: money(costs.usual) }}
              rows={costs.seasons.map(({ season, cost }) => ({ key: season, name: season, value: cost, text: money(cost) }))}
            />
          </div>
        </div>
        <div className="month-injuries">
          <h3>Cost by body area</h3>
          {/* The table scrolls when it is taller than the charts, so the keyboard must reach it. */}
          <div className="rows" tabIndex={0} role="region" aria-label="Cost by body area">
            <table>
              <thead><tr><th scope="col">Injury</th><th scope="col">Games missed</th><th scope="col">Cost</th></tr></thead>
              <tbody>
                {costs.parts.map(({ part, gamesLost, cost }) => (
                  <tr key={part}><td><span><Mannequin part={part} />{part}</span></td><td>{whole(gamesLost)}</td><td>{money(cost)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
