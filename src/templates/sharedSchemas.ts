import "server-only";
import { Schema } from "effect";
import { isContributionYear, LATEST_YEAR } from "@/src/github/contributionYear";
import { isGithubUsername } from "@/src/github/githubUsername";
import { MAX_BACKGROUND_ZOOM, MIN_BACKGROUND_ZOOM } from "@/src/banner/background";
import { CONTENT_ALIGNS } from "@/src/banner/layout/contentPosition";
import { PROFILE_POSITIONS } from "@/src/banner/layout/profilePosition";
import { CONTENT_SIZES } from "@/src/banner/layout/contentSize";
import { CREDIT_CONTENTS, CREDIT_STYLES } from "@/src/banner/overlays/credit";
import { BANNER_FORMAT_IDS } from "@/src/banner/formats";
import { GRID_COLOR_IDS } from "@/src/banner/contribution-grid/gridColors";
import { CONTRIBUTION_CELL_SHAPES } from "@/src/banner/contribution-grid/cellShape";
import { isTextColor } from "@/src/banner/textColors";
import { isIconSelection, MAX_ICONS } from "@/src/icons/iconSelection";
import {
  flag,
  numberBetween,
  oneOf,
  requiredText,
  text,
  textWhere,
} from "@/src/server/schemaFields";

const percent = numberBetween(0, 100);
const position = Schema.Struct({ x: percent, y: percent }).annotate({
  message: "Must be an object with x and y",
});

export const bannerFields = {
  format: oneOf(BANNER_FORMAT_IDS),
  alignment: oneOf(CONTENT_ALIGNS),
  backgroundImage: Schema.optional(text),
  backgroundPosition: Schema.optional(position),
  backgroundZoom: Schema.optional(numberBetween(MIN_BACKGROUND_ZOOM, MAX_BACKGROUND_ZOOM)),
  backgroundOpacity: Schema.optional(percent),
  /** Set by dragging the content in the preview. */
  contentPosition: Schema.optional(position),
  logoImage: Schema.optional(text),
  logoSize: oneOf(CONTENT_SIZES),
  /** Set by dragging the logo in the preview. */
  logoPosition: Schema.optional(position),
  creditStyle: oneOf(CREDIT_STYLES),
  creditContent: oneOf(CREDIT_CONTENTS),
  /** Set by dragging the credit in the preview. */
  creditPosition: Schema.optional(position),
};

export const contentSize = oneOf(CONTENT_SIZES);

/** An empty username only gets "Required". */
export const githubUsername = requiredText.check(
  Schema.makeFilter((value: string) => value === "" || isGithubUsername(value), {
    message: "Must be a GitHub username",
  }),
);

/** Shared by the GitHub, contribution and AI usage banners. */
export const gridStyleFields = {
  gridColors: oneOf(GRID_COLOR_IDS),
  cellShape: oneOf(CONTRIBUTION_CELL_SHAPES),
};

/** Shared by the GitHub and contribution banners. */
export const contributionGridFields = {
  ...gridStyleFields,
  year: textWhere(isContributionYear, `Must be a four-digit year or "${LATEST_YEAR}"`),
};

/** Shared by the GitHub, repos and stats banners. */
export const profileFields = {
  username: githubUsername,
  showAvatar: flag,
  showDisplayName: flag,
  profilePosition: oneOf(PROFILE_POSITIONS),
};

export const iconSelection = Schema.makeFilter(isIconSelection, {
  message: `Must be at most ${MAX_ICONS} Simple Icons slugs, comma-separated, each once`,
});

export const textColor = textWhere(isTextColor, "Unknown color");

/** The settings every banner has. */
export type BaseSettings = Schema.Struct<typeof bannerFields>["Type"];

export type ProfileSettings = Schema.Struct<typeof profileFields>["Type"];

export type ContributionGridSettings = Schema.Struct<typeof contributionGridFields>["Type"];

export type GridStyleSettings = Schema.Struct<typeof gridStyleFields>["Type"];
