import "server-only";
import { Schema } from "effect";
import { flag } from "@/src/server/schemaFields";
import {
  bannerFields,
  contentSize,
  contributionGridFields,
  profileFields,
} from "@/src/templates/sharedSchemas";

export const githubSchema = Schema.Struct({
  ...bannerFields,
  ...contributionGridFields,
  ...profileFields,
  showMonthLabels: flag,
  showDayLabels: flag,
  showContributionCount: flag,
  contentSize,
});
