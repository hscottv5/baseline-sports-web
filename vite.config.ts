import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { checkTotals } from "./src/checkTotals.ts";

// Which numbers to build with: the made-up ones in sample/, unless TOTALS_DIR names another folder.
const totals = resolve(import.meta.dirname, process.env.TOTALS_DIR || "sample");

export default defineConfig({
  plugins: [
    react(),
    { name: "check-totals", buildStart: () => checkTotals(totals) },
  ],
  // `import seasons from "totals/league-seasons.json"` reads from that folder.
  resolve: { alias: { totals } },
  // The dev server only serves files inside the project unless it is told otherwise.
  server: { fs: { allow: [import.meta.dirname, totals] } },
  // Recharts is most of the site's code: about 190 kB once compressed. Warn if it grows past that.
  build: { chunkSizeWarningLimit: 700 },
  test: { include: ["tests/unit/**/*.test.{ts,tsx}"] },
});
