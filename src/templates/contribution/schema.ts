import "server-only";
import { Schema } from "effect";
import { CONTENT_SIZES_OR_FILL } from "@/src/banner/layout/contentSize";
import { GRID_TEXT_MAX_LENGTH, isGridText } from "@/src/banner/contribution-grid/gridText";
import { flag, oneOf, textWhere } from "@/src/server/schemaFields";
import {
  bannerFields,
  contributionGridFields,
  githubUsername,
} from "@/src/templates/sharedSchemas";

export const contributionSchema = Schema.Struct({
  ...bannerFields,
  ...contributionGridFields,
  username: githubUsername,
  contentSize: oneOf(CONTENT_SIZES_OR_FILL),
  gridText: textWhere(
    isGridText,
    `Must fit the grid: at most ${GRID_TEXT_MAX_LENGTH} letters, digits, spaces or - . ! ?, fewer when wide`,
  ),
  showContributions: flag,
});
