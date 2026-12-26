import type { SettingField } from "@/src/templates/types";

/** Sidebar names for settings whose schema label is unclear there. */
const LABELS: Record<string, string> = {
  logoImage: "Image",
  logoSize: "Size",
  creditStyle: "Style",
  creditContent: "Shows",
};

export function fieldLabel(field: SettingField): string {
  return LABELS[field.key] ?? field.label;
}

/** Also holds the username, which isn't one of the template's fields. */
export const PROFILE_GROUP = "Profile";

/** Also holds the app's light/dark setting. */
export const STYLE_GROUP = "Style";

/** What the banner shows comes first, then how it looks, and last what lies on top of it. */
const GROUPS: Array<{ title: string; keys: string[]; startsClosed?: boolean }> = [
  { title: PROFILE_GROUP, keys: ["showAvatar", "showDisplayName"] },
  { title: "Usage", keys: ["usage"] },
  { title: "Feed", keys: ["feed", "postCount", "showDates"] },
  { title: "Quote", keys: ["quote", "author", "authorPrefix"] },
  { title: "Intro", keys: ["name", "headline", "tagline", "photoImage"] },
  { title: "Links", keys: ["github", "linkedin", "x", "website", "email"] },
  { title: "Icons", keys: ["icons", "iconsPerRow", "showNames"] },
  { title: "Certifications", keys: ["certifications", "badgesPerRow", "showIssuer", "showYear"] },
  {
    title: "Repositories",
    keys: [
      "repoSource",
      "selectedRepos",
      "repoCount",
      "showDescription",
      "showLanguage",
      "showStars",
      "showForks",
      "showRelease",
      "showUpdated",
    ],
  },
  {
    title: "Contributions",
    keys: ["year", "gridText", "showMonthLabels", "showDayLabels", "showContributions"],
  },
  {
    title: "Terminal",
    keys: [
      "role",
      "location",
      "editor",
      "shell",
      "os",
      "keyColor",
      "showColorBlocks",
      "showWindow",
    ],
  },
  {
    title: "Stats",
    keys: [
      "showRepoCount",
      "showStarCount",
      "showFollowerCount",
      "showFollowingCount",
      "showPullRequestCount",
      "showContributionCount",
      "showTokenCount",
      "showCost",
      "showActiveDays",
      "showCurrentStreak",
      "showLongestStreak",
      "showStreak",
      "showLanguages",
      "showOrganizations",
      "showHeatmap",
      "showModels",
      "showAgents",
    ],
  },
  { title: "Format", keys: ["format"] },
  { title: STYLE_GROUP, keys: ["gridColors", "cellShape", "showIconColors", "backgroundImage"] },
  {
    title: "Typography",
    keys: ["font", "fontStyle", "quoteColor", "quoteMarks", "markColor", "authorColor"],
    startsClosed: true,
  },
  {
    title: "Layout",
    keys: ["alignment", "profilePosition", "contentSize", "authorSize"],
    startsClosed: true,
  },
  { title: "Logo", keys: ["logoImage", "logoSize"], startsClosed: true },
  { title: "Credit", keys: ["creditStyle", "creditContent"], startsClosed: true },
];

export interface SettingGroup {
  title: string;
  fields: SettingField[];
  startsClosed: boolean;
}

/** Groups a template's settings for the sidebar. A setting without a group isn't shown. */
export function groupFields(fields: SettingField[]): SettingGroup[] {
  return GROUPS.map(({ title, keys, startsClosed = false }) => ({
    title,
    startsClosed,
    fields: [
      ...keys.flatMap((key) => fields.filter((field) => field.key === key && !field.group)),
      ...fields.filter((field) => field.group === title),
    ],
  })).filter(
    ({ title, fields }) => fields.length > 0 || title === PROFILE_GROUP || title === STYLE_GROUP,
  );
}
