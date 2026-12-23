import { CONTENT_SIZE_OPTIONS, DEFAULT_CONTENT_SIZE } from "@/src/banner/layout/contentSize";
import type { TemplateDefinition } from "@/src/templates/types";
import type { TemplateSettings } from "@/src/templates/schemas";
import { GRID_TEXT_MAX_LENGTH, toGridText } from "@/src/banner/contribution-grid/gridText";
import {
  alignmentField,
  backgroundField,
  bannerInitialSettings,
  cellShapeField,
  contentSizeField,
  contributionGridInitialSettings,
  gridColorsField,
  overlayFields,
  formatField,
  yearField,
} from "@/src/templates/sharedFields";

export const contributionDefinition: TemplateDefinition<TemplateSettings["contribution"]> = {
  meta: {
    id: "contribution",
    title: "Contribution Banner",
    description: "Your GitHub contribution heatmap",
    needsUsername: true,
    githubData: ["contributions"],
  },
  highlights: ["year", "gridColors", "cellShape", "gridText"],
  schema: [
    formatField,
    gridColorsField,
    backgroundField,
    yearField,
    alignmentField,
    { ...contentSizeField, options: [...CONTENT_SIZE_OPTIONS, { label: "Fill", value: "fill" }] },
    cellShapeField,
    ...overlayFields,
    {
      key: "gridText",
      label: "Grid text",
      type: "text",
      maxLength: GRID_TEXT_MAX_LENGTH,
      normalize: toGridText,
    },
    // Disabled until there's text (StudioShell). Off leaves the grid empty behind the text.
    { key: "showContributions", label: "Contributions behind text", type: "toggle" },
  ],
  initialSettings: {
    ...bannerInitialSettings,
    ...contributionGridInitialSettings,
    username: "",
    contentSize: DEFAULT_CONTENT_SIZE,
    gridText: "",
    showContributions: false,
  },
};
