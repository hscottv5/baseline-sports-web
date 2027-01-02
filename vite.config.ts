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
  // Recharts and the numbers are most of the site. The numbers of every game are large, and will be loaded
  // for one team at a time later.
  // The colours use light-dark(), which these browsers and later ones know (May 2024). Without this it is
  // rewritten in a way that ignores the parts of the page that are always dark.
  build: { chunkSizeWarningLimit: 1200, cssTarget: ["chrome123", "firefox120", "safari17.5"] },
  test: { include: ["tests/unit/**/*.test.{ts,tsx}"] },
});
