// Saves the test coverage of lines to the analytics store, for /admin: the total and each folder in
// `src/`. CI runs it after `pnpm test --coverage` on main. Without the Redis variables it does
// nothing.
import { readFile } from "node:fs/promises";
import { folderCoverage } from "@/src/analytics/coverage";
import { COVERAGE_FIELD, coverageField, saveQuality } from "@/src/analytics/quality";

const summary = JSON.parse(await readFile("coverage/coverage-summary.json", "utf8")) as Record<
  string,
  { lines: { pct: number; total: number; covered: number } }
>;
const percent = summary.total.lines.pct;
const folders = Object.entries(folderCoverage(summary)).map(([folder, covered]) => [
  coverageField(folder),
  covered,
]);
const saved = await saveQuality({ [COVERAGE_FIELD]: percent, ...Object.fromEntries(folders) });
console.log(saved ? `Saved ${percent}% line coverage.` : "No stats store, so nothing was saved.");
