import { describe, expect, it } from "vitest";
import { breakdown, failureFields } from "./series";

describe("failureFields", () => {
  it("keeps the first line of the message, without links", () => {
    const message =
      "RenderFailed: page.goto: net::ERR_FAILED at https://omnivix.app/render/x?token=secret\n  at stack";
    expect(failureFields(message)).toEqual([
      "failures",
      "failures:message:RenderFailed: page.goto: net::ERR_FAILED at <url>",
    ]);
  });

  it("shortens long messages", () => {
    const [, field] = failureFields("x".repeat(500));
    expect(field.length).toBe("failures:message:".length + 120);
  });
});

describe("breakdown", () => {
  it("lists one series, most first and ties by name", () => {
    const totals = {
      exports: 9,
      "exports:size:wide": 2,
      "exports:size:header": 5,
      "exports:size:card": 2,
      "exports:template:github": 9,
    };
    expect(breakdown(totals, "exports:size")).toEqual([
      ["header", 5],
      ["card", 2],
      ["wide", 2],
    ]);
  });
});
