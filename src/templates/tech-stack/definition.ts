import { DEFAULT_CONTENT_SIZE } from "@/src/banner/layout/contentSize";
import type { TemplateDefinition } from "@/src/templates/types";
import type { TemplateSettings } from "@/src/templates/schemas";
import {
  DEFAULT_ICONS,
  DEFAULT_ICONS_PER_ROW,
  MAX_ICONS_PER_ROW,
  MIN_ICONS_PER_ROW,
} from "@/src/templates/tech-stack/techStack";
import {
  alignmentField,
  backgroundField,
  bannerInitialSettings,
  contentSizeField,
  overlayFields,
  formatField,
} from "@/src/templates/sharedFields";

export const techStackDefinition: TemplateDefinition<TemplateSettings["tech-stack"]> = {
  meta: {
    id: "tech-stack",
    title: "Tech Stack Banner",
    description: "Your tech stack",
    needsUsername: false,
    githubData: [],
  },
  highlights: ["icons", "showNames", "showIconColors"],
  schema: [
    formatField,
    backgroundField,
    alignmentField,
    contentSizeField,
    { key: "icons", label: "Icons", type: "iconPicker", required: true },
    {
      key: "iconsPerRow",
      label: "Icons per row",
      type: "range",
      min: MIN_ICONS_PER_ROW,
      max: MAX_ICONS_PER_ROW,
      step: 1,
    },
    { key: "showNames", label: "Names", type: "toggle" },
    { key: "showIconColors", label: "Icon colors", type: "toggle" },
    ...overlayFields,
  ],
  initialSettings: {
    ...bannerInitialSettings,
    contentSize: DEFAULT_CONTENT_SIZE,
    icons: DEFAULT_ICONS,
    iconsPerRow: DEFAULT_ICONS_PER_ROW,
    showNames: true,
    showIconColors: true,
  },
};
