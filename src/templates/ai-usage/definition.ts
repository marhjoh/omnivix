import { DEFAULT_CONTENT_SIZE } from "@/src/banner/layout/contentSize";
import { DEFAULT_CELL_SHAPE } from "@/src/banner/contribution-grid/cellShape";
import type { TemplateDefinition } from "@/src/templates/types";
import type { TemplateSettings } from "@/src/templates/schemas";
import {
  alignmentField,
  backgroundField,
  bannerInitialSettings,
  cellShapeField,
  contentSizeField,
  gridColorsField,
  overlayFields,
  formatField,
} from "@/src/templates/sharedFields";

export const aiUsageDefinition: TemplateDefinition<TemplateSettings["ai-usage"]> = {
  meta: {
    id: "ai-usage",
    title: "AI Usage Banner",
    description: "Your AI coding usage",
    needsUsername: false,
    githubData: [],
  },
  highlights: ["showTokenCount", "showCost", "showModels", "showAgents", "showHeatmap"],
  schema: [
    formatField,
    gridColorsField,
    backgroundField,
    alignmentField,
    contentSizeField,
    cellShapeField,
    { key: "usage", label: "AI usage", type: "usagePaste", required: true },
    { key: "showTokenCount", label: "Tokens", type: "toggle" },
    // Disabled when the paste has no cost (StudioShell).
    { key: "showCost", label: "Cost", type: "toggle" },
    { key: "showActiveDays", label: "Active days", type: "toggle" },
    { key: "showCurrentStreak", label: "Current streak", type: "toggle" },
    { key: "showLongestStreak", label: "Longest streak", type: "toggle" },
    { key: "showHeatmap", label: "Heatmap", type: "toggle" },
    { key: "showModels", label: "Models", type: "toggle" },
    { key: "showAgents", label: "Agents", type: "toggle" },
    { key: "showIconColors", label: "Icon colors", type: "toggle" },
    ...overlayFields,
  ],
  initialSettings: {
    ...bannerInitialSettings,
    contentSize: DEFAULT_CONTENT_SIZE,
    gridColors: "claude",
    cellShape: DEFAULT_CELL_SHAPE,
    usage: "",
    showTokenCount: true,
    showCost: true,
    showActiveDays: true,
    showCurrentStreak: false,
    showLongestStreak: true,
    showHeatmap: true,
    showModels: true,
    showAgents: true,
    showIconColors: true,
  },
};
