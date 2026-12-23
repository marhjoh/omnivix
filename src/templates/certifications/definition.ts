import { DEFAULT_CONTENT_SIZE } from "@/src/banner/layout/contentSize";
import type { TemplateDefinition } from "@/src/templates/types";
import type { TemplateSettings } from "@/src/templates/schemas";
import {
  DEFAULT_BADGES_PER_ROW,
  DEFAULT_CERTIFICATIONS,
  MAX_BADGES_PER_ROW,
  MIN_BADGES_PER_ROW,
} from "@/src/templates/certifications/certifications";
import {
  alignmentField,
  backgroundField,
  bannerInitialSettings,
  contentSizeField,
  overlayFields,
  formatField,
} from "@/src/templates/sharedFields";

export const certificationsDefinition: TemplateDefinition<TemplateSettings["certifications"]> = {
  meta: {
    id: "certifications",
    title: "Certifications Banner",
    description: "Your certifications",
    needsUsername: false,
    githubData: [],
  },
  highlights: ["showIssuer", "showYear", "showIconColors"],
  schema: [
    formatField,
    backgroundField,
    alignmentField,
    contentSizeField,
    {
      key: "certifications",
      label: "Certifications",
      type: "certificationList",
      required: true,
    },
    {
      key: "badgesPerRow",
      label: "Badges per row",
      type: "range",
      min: MIN_BADGES_PER_ROW,
      max: MAX_BADGES_PER_ROW,
      step: 1,
    },
    { key: "showIssuer", label: "Issuer", type: "toggle" },
    { key: "showYear", label: "Year", type: "toggle" },
    { key: "showIconColors", label: "Icon colors", type: "toggle" },
    ...overlayFields,
  ],
  initialSettings: {
    ...bannerInitialSettings,
    contentSize: DEFAULT_CONTENT_SIZE,
    certifications: DEFAULT_CERTIFICATIONS,
    badgesPerRow: DEFAULT_BADGES_PER_ROW,
    showIssuer: true,
    showYear: true,
    showIconColors: true,
  },
};
