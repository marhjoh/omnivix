import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Repo } from "@/src/github/types";
import { RepoCard } from "@/src/templates/repos/RepoCard";
import { bannerUiChrome } from "@/src/theme/theme";

const repo: Repo = {
  id: "1",
  name: "hello-world",
  description: null,
  language: null,
  languageColor: null,
  stargazers: 0,
  forks: 0,
  release: "v2.4.1",
  updatedAt: "2026-12-25T23:55:48Z",
};

function card(repo: Repo, details: { showRelease: boolean; showUpdated: boolean }) {
  return renderToStaticMarkup(
    createElement(RepoCard, {
      repo,
      chrome: bannerUiChrome("dark"),
      showDescription: false,
      showLanguage: false,
      showStars: false,
      showForks: false,
      ...details,
    }),
  );
}

describe("RepoCard", () => {
  it("shows the release and the month of the last push", () => {
    const html = card(repo, { showRelease: true, showUpdated: true });
    expect(html).toContain("v2.4.1");
    expect(html).toContain("Dec 2026");
  });

  it("shows no release for a repository without one", () => {
    const html = card({ ...repo, release: null }, { showRelease: true, showUpdated: false });
    expect(html).toBe(card(repo, { showRelease: false, showUpdated: false }));
  });
});
