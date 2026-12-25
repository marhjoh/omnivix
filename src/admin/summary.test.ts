import { describe, expect, it } from "vitest";
import type { DailyCounts } from "@/src/analytics/counters";
import {
  changeOf,
  chartPoints,
  durationPercentile,
  measurementRange,
  withNewStars,
} from "./summary";

const days = (counts: number[]) =>
  counts.map((exports, index) => ({
    day: `2026-01-${String(index + 1).padStart(2, "0")}`,
    counts: { exports },
  }));

describe("changeOf", () => {
  it("gives a percentage only when the earlier count is big enough", () => {
    expect(changeOf(30, 20)).toEqual({ difference: 10, percent: 50 });
    expect(changeOf(5, 2)).toEqual({ difference: 3, percent: null });
    expect(changeOf(0, 0)).toEqual({ difference: 0, percent: null });
  });
});

describe("chartPoints", () => {
  it("pairs each day with the same day of the period before", () => {
    const dailyCounts = days([1, 2, 3, 4, 5, 6]);
    const { points, daysPerPoint } = chartPoints(
      dailyCounts.slice(3),
      dailyCounts.slice(0, 3),
      "exports",
    );
    expect(daysPerPoint).toBe(1);
    expect(points).toEqual([
      { day: "2026-01-04", value: 4, previous: 1 },
      { day: "2026-01-05", value: 5, previous: 2 },
      { day: "2026-01-06", value: 6, previous: 3 },
    ]);
  });

  it("adds up whole weeks for long periods, ending today", () => {
    const dailyCounts = days(Array.from({ length: 200 }, () => 1)).map((day, index) => ({
      ...day,
      day: String(index),
    }));
    const { points, daysPerPoint } = chartPoints(
      dailyCounts.slice(100),
      dailyCounts.slice(0, 100),
      "exports",
    );
    expect(daysPerPoint).toBe(7);
    expect(points).toHaveLength(14);
    expect(points[0]).toMatchObject({ day: "102", value: 7, previous: 7 });
    expect(points.at(-1)).toMatchObject({ day: "193", value: 7 });
  });
});

describe("durationPercentile", () => {
  it("returns the end of the bucket that reaches the share", () => {
    const totals = { "exports:seconds:6": 5, "exports:seconds:8": 4, "exports:seconds:20": 1 };
    expect(durationPercentile(totals, 0.5)).toBe(6);
    expect(durationPercentile(totals, 0.9)).toBe(8);
    expect(durationPercentile(totals, 0.95)).toBe(20);
    expect(durationPercentile({}, 0.5)).toBeNull();
  });
});

describe("withNewStars", () => {
  it("counts the stars gained since the last measured day", () => {
    const dailyCounts: DailyCounts[] = [
      { day: "2026-01-01", counts: { "quality:stars": 2 } },
      { day: "2026-01-02", counts: {} },
      { day: "2026-01-03", counts: { "quality:stars": 5 } },
      { day: "2026-01-04", counts: { "quality:stars": 4 } },
    ];
    expect(withNewStars(dailyCounts).map(({ counts }) => counts["stars:new"])).toEqual([
      0,
      undefined,
      3,
      -1,
    ]);
  });
});

describe("measurementRange", () => {
  it("finds the first and last day a measurement was taken", () => {
    const dailyCounts: DailyCounts[] = [
      { day: "2026-01-01", counts: {} },
      { day: "2026-01-02", counts: { "quality:coverage": 40.5 } },
      { day: "2026-01-03", counts: {} },
      { day: "2026-01-04", counts: { "quality:coverage": 41 } },
    ];
    expect(measurementRange(dailyCounts, "quality:coverage")).toEqual({
      first: { day: "2026-01-02", value: 40.5 },
      last: { day: "2026-01-04", value: 41 },
    });
    expect(measurementRange(dailyCounts, "quality:lighthouse:landing:seo")).toBeNull();
  });
});
