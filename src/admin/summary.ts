import { STARS_FIELD } from "@/src/analytics/quality";
import { breakdown, DURATION_BUCKETS, SERIES } from "@/src/analytics/series";
import { valueLabel } from "@/src/admin/labels";
import { visitorsField, type DailyCounts } from "@/src/analytics/counters";

/** Stars gained per day, worked out from the daily totals (see `withNewStars`). */
const NEW_STARS_FIELD = "stars:new";

export type Totals = Record<string, number>;

export type LabeledCount = { label: string; count: number };

const countOf =
  (...fields: string[]) =>
  (counts: Totals) =>
    fields.reduce((sum, field) => sum + (counts[field] ?? 0), 0);

/** The tiles above the chart. Clicking one shows it in the chart. */
export const METRICS = [
  { id: "visitors", label: "Visitors", count: countOf(visitorsField("site")) },
  { id: "views", label: "Page views", count: countOf(SERIES.views) },
  {
    id: "exports",
    label: "Exports",
    count: countOf(`${SERIES.source}:download`, `${SERIES.source}:copy`),
  },
  { id: "image-urls", label: "Image URLs", count: countOf(`${SERIES.source}:image-url`) },
  {
    id: "failures",
    label: "Export failures",
    count: countOf(SERIES.failures),
    lowerIsBetter: true,
  },
  { id: "limits", label: "Limit hits", count: countOf(SERIES.limits), lowerIsBetter: true },
  {
    id: "llms",
    label: "llms.txt reads",
    count: (counts: Totals) =>
      breakdown(counts, SERIES.llmsReader).reduce((sum, [, count]) => sum + count, 0),
  },
  { id: "stars", label: "New stars", count: countOf(NEW_STARS_FIELD) },
] as const;

export type Metric = (typeof METRICS)[number];

export function metricById(raw: string | string[] | undefined): Metric {
  return METRICS.find(({ id }) => id === raw) ?? METRICS[0];
}

/** Below this, a percentage swings too much to mean anything, so only the difference shows. */
const MIN_COUNT_FOR_PERCENT = 20;

/** Longer periods get one point per week, so the line stays readable. */
const DAYS_PER_POINT_ABOVE_90 = 7;

export type Change = { difference: number; percent: number | null };

export function changeOf(current: number, previous: number): Change {
  return {
    difference: current - previous,
    percent:
      previous >= MIN_COUNT_FOR_PERCENT
        ? Math.round(((current - previous) / previous) * 100)
        : null,
  };
}

export type ChartPoint = {
  /** The first day the point covers. */
  day: string;
  value: number;
  previous: number;
};

/**
 * One point per day, or per week for long periods, counted back from today. The last one is still
 * running. Days left over at the start are dropped, so no point covers less than the others.
 */
export function chartPoints(
  current: DailyCounts[],
  previous: DailyCounts[],
  count: (counts: Totals) => number,
): { points: ChartPoint[]; daysPerPoint: number } {
  const daysPerPoint = current.length > 90 ? DAYS_PER_POINT_ABOVE_90 : 1;
  const sum = (days: DailyCounts[]) => days.reduce((total, { counts }) => total + count(counts), 0);
  const points: ChartPoint[] = [];
  for (let end = current.length; end >= daysPerPoint; end -= daysPerPoint) {
    const start = end - daysPerPoint;
    points.unshift({
      day: current[start].day,
      value: sum(current.slice(start, end)),
      previous: sum(previous.slice(start, end)),
    });
  }
  return { points, daysPerPoint };
}

/**
 * The export time that `share` of exports finished within, from the time buckets. It's an upper
 * bound: the bucket's end.
 */
export function durationPercentile(totals: Totals, share: number): number | null {
  const counts = DURATION_BUCKETS.map((bound) => totals[`${SERIES.duration}:${bound}`] ?? 0);
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (!total) return null;
  let seen = 0;
  return DURATION_BUCKETS.find((_, index) => (seen += counts[index]) >= share * total)!;
}

/** A bar list's row. `color` replaces the bar's blue, and `icon` is an emoji before the label. */
export type Row = LabeledCount & { icon?: string; color?: string };

export function rowsOf(
  totals: Totals,
  series: string,
  extras?: (value: string) => Pick<Row, "icon" | "color">,
): Row[] {
  return breakdown(totals, series).map(([value, count]) => ({
    label: valueLabel(series, value),
    count,
    ...extras?.(value),
  }));
}

export function partsOf(totals: Totals, series: string, values: readonly string[]): LabeledCount[] {
  return values.map((value) => ({
    label: valueLabel(series, value),
    count: totals[`${series}:${value}`] ?? 0,
  }));
}

export function templateUse(totals: Totals): { id: string; opened: number; exported: number }[] {
  const opened = new Map(breakdown(totals, SERIES.opened));
  const exported = new Map(breakdown(totals, SERIES.template));
  return [...new Set([...opened.keys(), ...exported.keys()])]
    .map((id) => ({ id, opened: opened.get(id) ?? 0, exported: exported.get(id) ?? 0 }))
    .sort((a, b) => b.opened - a.opened || b.exported - a.exported);
}

/**
 * Adds the stars gained since the last measured day. The first measured day counts 0, since there's
 * nothing before it to compare with.
 */
export function withNewStars(days: DailyCounts[]): DailyCounts[] {
  let previous: number | undefined;
  return days.map(({ day, counts }) => {
    const total = counts[STARS_FIELD];
    if (total === undefined) return { day, counts };
    const gained = previous === undefined ? 0 : total - previous;
    previous = total;
    return { day, counts: { ...counts, [NEW_STARS_FIELD]: gained } };
  });
}

export type Measurement = { day: string; value: number };

/** The values of a measured series on the latest day that has them, lowest first. */
export function latestMeasurements(days: DailyCounts[], series: string): Row[] {
  const rows = days
    .map(({ counts }) => breakdown(counts, series))
    .findLast((values) => values.length);
  return (rows ?? []).map(([label, count]) => ({ label, count })).sort((a, b) => a.count - b.count);
}

export function measurements(days: DailyCounts[], field: string): Measurement[] {
  return days
    .filter(({ counts }) => field in counts)
    .map(({ day, counts }) => ({ day, value: counts[field] }));
}
