import { describe, expect, it } from "vitest";
import { isTemplateId, templateRegistry, templateSummary } from "./registry";
import { TEMPLATE_IDS } from "./types";

describe("isTemplateId", () => {
  it("accepts the templates", () => {
    expect(isTemplateId("github")).toBe(true);
    expect(isTemplateId("quote")).toBe(true);
  });

  it.each(["nope", "constructor"])("rejects %s", (id) => {
    expect(isTemplateId(id)).toBe(false);
  });
});

describe("templateSummary", () => {
  it.each(TEMPLATE_IDS)("names every highlight of %s", (id) => {
    const [about, highlights] = templateSummary(id).split(": ");
    expect(about).toMatch(/^Your .*[^.]$/);
    expect(highlights.split(/, | and /)).toHaveLength(templateRegistry[id].highlights.length);
  });
});
