import { ALL } from "./numbers";
import { Picker } from "./Picker";

type Props = { seasons: string[]; season: string; onSeason: (season: string) => void };

export function SeasonPicker({ seasons, season, onSeason }: Props) {
  const options = [{ value: ALL, text: "All seasons" }, ...seasons.map((name) => ({ value: name, text: name }))];
  return <Picker id="season" label="Season" value={season} options={options} onPick={onSeason} />;
}
