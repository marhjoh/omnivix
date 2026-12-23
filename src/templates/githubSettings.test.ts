import { describe, expect, it } from "vitest";
import { usernameOf } from "./githubSettings";
import { templateRegistry } from "@/src/templates/registry";

describe("usernameOf", () => {
  it("reads the username, or none for a template without one", () => {
    const github = templateRegistry["github"].initialSettings;
    expect(usernameOf({ ...github, username: "octocat" })).toBe("octocat");
    expect(usernameOf(templateRegistry["quote"].initialSettings)).toBe("");
  });
});
