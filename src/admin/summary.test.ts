import { describe, expect, it } from "vitest";
import type { DailyCounts } from "@/src/analytics/counters";
import {
  changeOf,
  chartPoints,
  durationPercentile,
  measurements,
  metricById,
  templateUse,
  withNewStars,
  latestMeasurements,
} from "./summary";

const days = (counts: number[]) =>
  counts.map((exports, index) => ({
    day: `2026-01-${String(index + 1).padStart(2, "0")}`,
    counts: { exports },
  }));

describe("metrics", () => {
  const totals = {
    exports: 20,
    "exports:source:download": 8,
    "exports:source:copy": 4,
    "exports:source:api": 3,
    "exports:source:image-url": 5,
    "llms:reader:GPTBot": 2,
    "llms:reader:curl": 1,
  };

  it("counts only downloads and copies as exports", () => {
    expect(metricById("exports").count(totals)).toBe(12);
    expect(metricById("image-urls").count(totals)).toBe(5);
  });

  it("adds up every reader of llms.txt", () => {
    expect(metricById("llms").count(totals)).toBe(3);
  });
});

describe("templateUse", () => {
  it("pairs opened and exported, with the most opened first", () => {
    const totals = { "opened:quote": 2, "opened:github": 5, "exports:template:stats": 9 };
    expect(templateUse(totals)).toEqual([
      { id: "github", opened: 5, exported: 0 },
      { id: "quote", opened: 2, exported: 0 },
      { id: "stats", opened: 0, exported: 9 },
    ]);
  });
});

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
      ({ exports }) => exports,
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
      ({ exports }) => exports,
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

describe("measurements", () => {
  it("leaves out the days a measurement wasn't taken", () => {
    const dailyCounts: DailyCounts[] = [
      { day: "2026-01-01", counts: {} },
      { day: "2026-01-02", counts: { "quality:coverage": 40.5 } },
      { day: "2026-01-03", counts: {} },
      { day: "2026-01-04", counts: { "quality:coverage": 41 } },
    ];
    expect(measurements(dailyCounts, "quality:coverage")).toEqual([
      { day: "2026-01-02", value: 40.5 },
      { day: "2026-01-04", value: 41 },
    ]);
    expect(measurements(dailyCounts, "quality:lighthouse:landing:seo")).toEqual([]);
  });
});

describe("latestMeasurements", () => {
  it("takes the latest day with the series, lowest first", () => {
    const dailyCounts: DailyCounts[] = [
      { day: "2026-01-01", counts: { "quality:coverage:studio": 2, "quality:coverage:ui": 9 } },
      {
        day: "2026-01-02",
        counts: { "quality:coverage:studio": 4, "quality:coverage:server": 98 },
      },
      { day: "2026-01-03", counts: { "quality:coverage": 43 } },
    ];
    expect(latestMeasurements(dailyCounts, "quality:coverage")).toEqual([
      { label: "studio", count: 4 },
      { label: "server", count: 98 },
    ]);
    expect(latestMeasurements(dailyCounts, "quality:stars")).toEqual([]);
  });
});
