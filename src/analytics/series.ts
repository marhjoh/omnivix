import type { TimedLimit } from "@/src/api/apiError";
import { countEvent } from "@/src/analytics/counters";

// Analytics are counters in one Redis hash per UTC day. Each event adds one to a few fields, named
// `<series>` or `<series>:<value>`. Values that come from a request, like referring sites or failure
// messages, are cleaned and shortened first.

export const SERIES = {
  views: "views",
  page: "views:page",
  referrer: "views:source",
  country: "views:country",
  device: "views:device",
  browser: "views:browser",
  opened: "opened",
  exports: "exports",
  source: "exports:source",
  template: "exports:template",
  format: "exports:size",
  fileType: "exports:format",
  uiTheme: "exports:ui-theme",
  gridColors: "exports:grid-colors",
  background: "exports:background",
  credit: "exports:credit",
  duration: "exports:seconds",
  limits: "limits",
  failures: "failures",
  failureMessage: "failures:message",
  refused: "refused",
  llmsReader: "llms:reader",
  agentVisit: "agents",
} as const;

const MAX_MESSAGE_LENGTH = 120;

/**
 * Upper bounds of the export time buckets, in seconds. A render normally takes 6–14 s on Vercel and
 * stops at 45 s.
 */
export const DURATION_BUCKETS = [2, 4, 6, 8, 10, 12, 15, 20, 30, 45] as const;

function limitFields(limit: TimedLimit): string[] {
  return [SERIES.limits, `${SERIES.limits}:${limit}`];
}

/** Counts a 429 for the admin dashboard, by the limit that was hit. */
export function countLimitHit(limit: TimedLimit): void {
  countEvent(limitFields(limit));
}

/** Limits are counted on their own (`countLimitHit`). */
export type RefusalReason = "invalid" | "image" | "github-user" | "feed" | "too-long";

export function countRefused(reason: RefusalReason): void {
  countEvent([`${SERIES.refused}:${reason}`]);
}

export function failureFields(message: string): string[] {
  return [SERIES.failures, `${SERIES.failureMessage}:${cleanMessage(message)}`];
}

/**
 * The first line, without links. Browser errors quote the render URL, and its token holds the
 * banner's settings.
 */
function cleanMessage(message: string): string {
  const firstLine = message.split("\n").find((line) => line.trim()) ?? "";
  const cleaned = firstLine.replace(/\bhttps?:\/\/\S+/gi, "<url>").trim();
  return (cleaned || "Unknown error").slice(0, MAX_MESSAGE_LENGTH);
}

/** Each value of a series with its count, most first. */
export function breakdown(totals: Record<string, number>, series: string): [string, number][] {
  const prefix = `${series}:`;
  return Object.entries(totals)
    .filter(([field]) => field.startsWith(prefix))
    .map(([field, count]): [string, number] => [field.slice(prefix.length), count])
    .sort(([a, countA], [b, countB]) => countB - countA || a.localeCompare(b));
}
