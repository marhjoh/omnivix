import { describe, expect, it } from "vitest";
import { isTemplateId } from "./registry";

describe("isTemplateId", () => {
  it("accepts the templates", () => {
    expect(isTemplateId("github")).toBe(true);
    expect(isTemplateId("quote")).toBe(true);
  });

  it.each(["nope", "constructor"])("rejects %s", (id) => {
    expect(isTemplateId(id)).toBe(false);
  });
});
