import { describe, expect, it } from "vitest";
import type { Repo } from "@/src/github/types";
import {
  isRepoSelection,
  MAX_REPOS,
  parseRepoSelection,
  reposForBanner,
  reposShown,
} from "./repoSelection";

const repo = (name: string) => ({ name }) as Repo;
const lists = { pinned: [repo("pinned")], owned: [repo("a"), repo("b"), repo("c")] };

describe("parseRepoSelection", () => {
  it("reads names around spaces and empty entries", () => {
    expect(parseRepoSelection(" a, ,b ,")).toEqual(["a", "b"]);
    expect(parseRepoSelection(null)).toEqual([]);
  });
});

describe("isRepoSelection", () => {
  it("takes up to MAX_REPOS valid names", () => {
    expect(isRepoSelection("omnivix, .github, my_repo-2")).toBe(true);
    expect(isRepoSelection(Array.from({ length: MAX_REPOS + 1 }, (_, i) => `r${i}`).join())).toBe(
      false,
    );
    expect(isRepoSelection("not/a/name")).toBe(false);
  });
});

describe("reposShown", () => {
  it("shows every picked repo, and a whole number of pinned ones", () => {
    expect(reposShown("selected", 2)).toBe(MAX_REPOS);
    expect(reposShown("pinned", 2.6)).toBe(3);
  });
});

describe("reposForBanner", () => {
  it("draws the owned repos without a source, and the pinned ones when pinned", () => {
    expect(reposForBanner(lists, undefined, "")).toBe(lists.owned);
    expect(reposForBanner(lists, "pinned", "a")).toBe(lists.pinned);
  });

  it("keeps the picked order and leaves out names the owner no longer has", () => {
    expect(reposForBanner(lists, "selected", "c, gone, a").map((r) => r.name)).toEqual(["c", "a"]);
  });
});
