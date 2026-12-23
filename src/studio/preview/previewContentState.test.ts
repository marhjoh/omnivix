import { describe, expect, it } from "vitest";
import { previewContentState, previewLoadingMessage } from "./previewContentState";

describe("previewContentState", () => {
  const base = {
    missingSetting: undefined,
    hasProblem: false,
    dataReady: false,
  };

  it("is empty while a setting is missing, then error, loading or ready", () => {
    expect(previewContentState({ ...base, missingSetting: "username", hasProblem: true })).toBe(
      "empty",
    );
    expect(previewContentState({ ...base, missingSetting: "quote", dataReady: true })).toBe(
      "empty",
    );
    expect(previewContentState({ ...base, hasProblem: true })).toBe("error");
    expect(previewContentState(base)).toBe("loading");
    expect(previewContentState({ ...base, dataReady: true })).toBe("ready");
  });
});

describe("previewLoadingMessage", () => {
  it("names the data being loaded", () => {
    expect(previewLoadingMessage(["user", "contributions"])).toBe(
      "Loading profile and contributions…",
    );
    expect(previewLoadingMessage(["user", "contributions", "repos"])).toBe(
      "Loading profile, contributions, and repositories…",
    );
  });
});
