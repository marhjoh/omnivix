type FileCoverage = { lines: { total: number; covered: number } };

/**
 * The line coverage, in percent, of each folder in `src/`. `summary` is Vitest's json-summary
 * report, which has one entry per file under its absolute path, and a "total".
 */
export function folderCoverage(summary: Record<string, FileCoverage>): Record<string, number> {
  const lines: Record<string, { total: number; covered: number }> = {};
  for (const [path, { lines: file }] of Object.entries(summary)) {
    const [folder, inFolder] = path.split("/src/")[1]?.split("/") ?? [];
    if (!inFolder) continue;
    const sum = (lines[folder] ??= { total: 0, covered: 0 });
    sum.total += file.total;
    sum.covered += file.covered;
  }
  return Object.fromEntries(
    Object.entries(lines)
      .filter(([, { total }]) => total)
      .map(([folder, { total, covered }]) => [folder, Math.round((covered / total) * 1000) / 10]),
  );
}
