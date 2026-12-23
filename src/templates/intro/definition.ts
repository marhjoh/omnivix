import { DEFAULT_CONTENT_SIZE } from "@/src/banner/layout/contentSize";
import type { SettingField, TemplateDefinition } from "@/src/templates/types";
import type { TemplateSettings } from "@/src/templates/schemas";
import {
  DEFAULT_INTRO_ICONS,
  HEADLINE_MAX_LENGTH,
  INTRO_LINKS,
  LINK_MAX_LENGTH,
  NAME_MAX_LENGTH,
  TAGLINE_MAX_LENGTH,
} from "@/src/templates/intro/intro";
import {
  alignmentField,
  backgroundField,
  bannerInitialSettings,
  contentSizeField,
  overlayFields,
  formatField,
} from "@/src/templates/sharedFields";

export const introDefinition: TemplateDefinition<TemplateSettings["intro"]> = {
  meta: {
    id: "intro",
    title: "Intro Banner",
    description: "Your intro and links",
    needsUsername: false,
    githubData: [],
  },
  highlights: ["name", "headline", "tagline", "photoImage"],
  schema: [
    formatField,
    backgroundField,
    alignmentField,
    contentSizeField,
    { key: "name", label: "Name", type: "text", required: true, maxLength: NAME_MAX_LENGTH },
    { key: "headline", label: "Headline", type: "text", maxLength: HEADLINE_MAX_LENGTH },
    { key: "tagline", label: "Tagline", type: "textarea", maxLength: TAGLINE_MAX_LENGTH },
    { key: "photoImage", label: "Photo", type: "photoPicker" },
    ...INTRO_LINKS.map(({ key, label }): SettingField<TemplateSettings["intro"]> => ({
      key,
      label,
      type: "text",
      maxLength: LINK_MAX_LENGTH,
    })),
    { key: "icons", label: "Icons", type: "iconPicker" },
    { key: "showHeadline", label: "Headline", type: "toggle" },
    { key: "showLinks", label: "Links", type: "toggle" },
    { key: "showIcons", label: "Icons", type: "toggle" },
    { key: "showIconColors", label: "Icon colors", type: "toggle" },
    ...overlayFields,
  ],
  initialSettings: {
    ...bannerInitialSettings,
    contentSize: DEFAULT_CONTENT_SIZE,
    name: "Martin Johannessen",
    headline: "Developer",
    tagline: "Turning messy real-world problems into products.",
    github: "marhjoh",
    linkedin: "martinhejo",
    x: "",
    website: "",
    email: "",
    icons: DEFAULT_INTRO_ICONS,
    showHeadline: true,
    showLinks: true,
    showIcons: true,
    showIconColors: true,
  },
};
