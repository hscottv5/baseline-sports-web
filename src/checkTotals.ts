// Runs while the site is built, never in the browser. vite.config.ts calls it.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { files } from "./totals.ts";

/** Stop with a message unless the folder holds exactly the files the site expects. */
export function checkTotals(folder: string): void {
  // A file nobody expects could be a player's, so it is an error too.
  const expected = Object.keys(files).map((name) => `${name}.json`);
  const found = readdirSync(folder).filter((name) => !name.startsWith("."));
  const extra = found.filter((name) => !expected.includes(name));
  const missing = expected.filter((name) => !found.includes(name));
  if (extra.length > 0) throw new Error(`${folder} has files the site does not expect: ${extra.join(", ")}`);
  if (missing.length > 0) throw new Error(`${folder} is missing ${missing.join(", ")}. Run baseline export.`);

  for (const [name, shape] of Object.entries(files)) {
    const result = shape.safeParse(JSON.parse(readFileSync(join(folder, `${name}.json`), "utf8")));
    if (!result.success) {
      throw new Error(`${name}.json is not what the site expects:\n${z.prettifyError(result.error)}`);
    }
  }
}
