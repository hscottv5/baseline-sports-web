import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import about from "../../sample/about.json";
import leagueSeasons from "../../sample/league-seasons.json";
import { App } from "../../src/App";

const page = (made_up: boolean) =>
  renderToStaticMarkup(<App about={{ ...about, made_up }} leagueSeasons={leagueSeasons} />);

test("the banner shows for made-up numbers only", () => {
  expect(page(true)).toContain("Sample numbers");
  expect(page(false)).not.toContain("Sample numbers");
});
