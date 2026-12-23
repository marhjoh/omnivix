import "server-only";
import { Schema } from "effect";
import { flag } from "@/src/server/schemaFields";
import { bannerFields, contentSize, profileFields } from "@/src/templates/sharedSchemas";

export const statsSchema = Schema.Struct({
  ...bannerFields,
  ...profileFields,
  contentSize,
  showRepoCount: flag,
  showStarCount: flag,
  showFollowerCount: flag,
  showFollowingCount: flag,
  showPullRequestCount: flag,
  showContributionCount: flag,
  showCurrentStreak: flag,
  showLongestStreak: flag,
  showLanguages: flag,
  showOrganizations: flag,
  showIconColors: flag,
});
