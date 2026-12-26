import "server-only";
import { Schema } from "effect";
import { isRepoSelection, MAX_REPOS, REPO_SOURCES } from "@/src/templates/repos/repoSelection";
import { flag, numberBetween, oneOf, textWhere } from "@/src/server/schemaFields";
import { bannerFields, contentSize, profileFields } from "@/src/templates/sharedSchemas";

export const reposSchema = Schema.Struct({
  ...bannerFields,
  ...profileFields,
  repoSource: oneOf(REPO_SOURCES),
  selectedRepos: textWhere(
    isRepoSelection,
    `Must be at most ${MAX_REPOS} repository names, comma-separated`,
  ),
  repoCount: numberBetween(1, MAX_REPOS),
  showDescription: flag,
  showLanguage: flag,
  showStars: flag,
  showForks: flag,
  showRelease: flag,
  showUpdated: flag,
  contentSize,
});
