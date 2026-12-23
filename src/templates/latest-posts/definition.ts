import { DEFAULT_CONTENT_SIZE } from "@/src/banner/layout/contentSize";
import type { TemplateDefinition } from "@/src/templates/types";
import type { TemplateSettings } from "@/src/templates/schemas";
import { DEFAULT_POSTS, MAX_POSTS, MIN_POSTS } from "@/src/feeds/feed";
import {
  alignmentField,
  backgroundField,
  bannerInitialSettings,
  contentSizeField,
  overlayFields,
  formatField,
} from "@/src/templates/sharedFields";

export const latestPostsDefinition: TemplateDefinition<TemplateSettings["latest-posts"]> = {
  meta: {
    id: "latest-posts",
    title: "Latest Posts Banner",
    description: "Your latest blog posts",
    needsUsername: false,
    githubData: [],
  },
  highlights: ["feed", "postCount", "showDates"],
  schema: [
    formatField,
    backgroundField,
    alignmentField,
    contentSizeField,
    { key: "feed", label: "Feed", type: "feedLink", required: true },
    {
      key: "postCount",
      label: "Number of posts",
      type: "range",
      min: MIN_POSTS,
      max: MAX_POSTS,
      step: 1,
    },
    { key: "showDates", label: "Dates", type: "toggle" },
    ...overlayFields,
  ],
  initialSettings: {
    ...bannerInitialSettings,
    contentSize: DEFAULT_CONTENT_SIZE,
    feed: "",
    postCount: DEFAULT_POSTS,
    showDates: true,
  },
};
