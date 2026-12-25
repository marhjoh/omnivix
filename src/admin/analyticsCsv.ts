import { isMeasurement } from "@/src/analytics/quality";
import type { DailyCounts } from "@/src/analytics/counters";

/**
 * One row per day and one column per counter, for a spreadsheet. Columns are sorted by name, so
 * each series and its values sit together. A day without a measurement gets a blank cell, so a
 * chart doesn't drop to 0.
 */
export function analyticsCsv(days: DailyCounts[]): string {
  const fields = [...new Set(days.flatMap(({ counts }) => Object.keys(counts)))].sort();
  const cell = (counts: Record<string, number>, field: string) =>
    String(counts[field] ?? (isMeasurement(field) ? "" : 0));
  const rows = [
    ["day_utc", ...fields.map(columnName)],
    ...days.map(({ day, counts }) => [day, ...fields.map((field) => cell(counts, field))]),
  ];
  return rows.map((row) => row.join(",")).join("\r\n") + "\r\n";
}

/**
 * Quotes a column name that needs it. Failure messages and sources come from outside, so a leading
 * `=`, `+`, `-` or `@` gets a `'`, or spreadsheets would run it as a formula
 * (https://owasp.org/www-community/attacks/CSV_Injection).
 */
function columnName(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}
