import { DEFAULT_CONTENT_SIZE } from "@/src/banner/layout/contentSize";
import type { TemplateDefinition } from "@/src/templates/types";
import type { TemplateSettings } from "@/src/templates/schemas";
import {
  alignmentField,
  backgroundField,
  bannerInitialSettings,
  cellShapeField,
  contentSizeField,
  contributionGridInitialSettings,
  gridColorsField,
  overlayFields,
  profileFields,
  profileInitialSettings,
  profilePositionField,
  formatField,
  yearField,
} from "@/src/templates/sharedFields";

export const githubDefinition: TemplateDefinition<TemplateSettings["github"]> = {
  meta: {
    id: "github",
    title: "GitHub Banner",
    description: "Username, avatar, and contributions.",
    needsUsername: true,
    githubData: ["user", "contributions"],
  },
  schema: [
    formatField,
    gridColorsField,
    backgroundField,
    yearField,
    alignmentField,
    profilePositionField,
    contentSizeField,
    cellShapeField,
    ...profileFields,
    { key: "showMonthLabels", label: "Months", type: "toggle" },
    { key: "showDayLabels", label: "Weekdays", type: "toggle" },
    { key: "showContributionCount", label: "Contributions", type: "toggle", inContent: true },
    ...overlayFields,
  ],
  initialSettings: {
    ...bannerInitialSettings,
    ...contributionGridInitialSettings,
    ...profileInitialSettings,
    showMonthLabels: true,
    showDayLabels: true,
    showContributionCount: true,
    contentSize: DEFAULT_CONTENT_SIZE,
  },
};
