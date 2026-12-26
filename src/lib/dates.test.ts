import { describe, expect, it } from "vitest";
import { formatDayRange, formatMonth } from "./dates";

describe("formatDayRange", () => {
  it.each([
    ["2026-10-05", "2026-11-08", "Oct 5 – Nov 8, 2026"],
    ["2025-11-08", "2026-11-07", "Nov 8, 2025 – Nov 7, 2026"],
    ["2026-10-01", "2026-10-01", "Oct 1, 2026"],
  ])("formats %s to %s", (first, last, text) => {
    // Plain spaces around the dash, the same in Node and every browser.
    expect(formatDayRange(first, last)).toBe(text);
  });
});

describe("formatMonth", () => {
  it.each([
    ["2026-12-01T00:30:00Z", "Dec 2026"],
    ["2026-11-30T23:30:00Z", "Nov 2026"],
  ])("formats %s in UTC", (time, text) => {
    expect(formatMonth(time)).toBe(text);
  });
});
