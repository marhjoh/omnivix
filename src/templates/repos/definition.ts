import { DEFAULT_CONTENT_SIZE } from "@/src/banner/layout/contentSize";
import type { TemplateDefinition } from "@/src/templates/types";
import type { TemplateSettings } from "@/src/templates/schemas";
import { MAX_REPOS, REPO_SOURCES } from "@/src/templates/repos/repoSelection";
import {
  alignmentField,
  backgroundField,
  bannerInitialSettings,
  contentSizeField,
  overlayFields,
  profileFields,
  profileInitialSettings,
  profilePositionField,
  formatField,
} from "@/src/templates/sharedFields";

export const reposDefinition: TemplateDefinition<TemplateSettings["repos"]> = {
  meta: {
    id: "repos",
    title: "Repos Banner",
    description: "Your GitHub repositories",
    needsUsername: true,
    githubData: ["user", "repos"],
  },
  highlights: ["showDescription", "showLanguage", "showStars", "showForks"],
  schema: [
    formatField,
    backgroundField,
    alignmentField,
    profilePositionField,
    contentSizeField,
    ...profileFields,
    {
      key: "repoSource",
      label: "Source",
      type: "select",
      options: REPO_SOURCES.map((value) => ({
        label: value[0].toUpperCase() + value.slice(1),
        value,
      })),
    },
    { key: "selectedRepos", label: "Repositories", type: "repoMultiSelect" },
    { key: "repoCount", label: "Number of repos", type: "range", min: 1, max: MAX_REPOS, step: 1 },
    { key: "showDescription", label: "Description", type: "toggle" },
    { key: "showLanguage", label: "Language", type: "toggle" },
    { key: "showStars", label: "Stars", type: "toggle" },
    { key: "showForks", label: "Forks", type: "toggle" },
    { key: "showRelease", label: "Release", type: "toggle" },
    { key: "showUpdated", label: "Updated", type: "toggle" },
    ...overlayFields,
  ],
  initialSettings: {
    ...bannerInitialSettings,
    ...profileInitialSettings,
    repoSource: "pinned",
    selectedRepos: "",
    repoCount: MAX_REPOS,
    showDescription: true,
    showLanguage: true,
    showStars: true,
    showForks: true,
    showRelease: false,
    showUpdated: false,
    contentSize: DEFAULT_CONTENT_SIZE,
  },
};
