import "server-only";
import { Schema } from "effect";
import { isFeedLink, MAX_POSTS, MIN_POSTS } from "@/src/feeds/feed";
import { flag, numberBetween, requiredText } from "@/src/server/schemaFields";
import { bannerFields, contentSize } from "@/src/templates/sharedSchemas";

/** Empty until a feed is added. An empty value only gets "Required". */
const feedLink = requiredText.check(
  Schema.makeFilter((value: string) => value === "" || isFeedLink(value), {
    message: "Must be an https:// feed link",
  }),
);

export const latestPostsSchema = Schema.Struct({
  ...bannerFields,
  contentSize,
  feed: feedLink,
  postCount: numberBetween(MIN_POSTS, MAX_POSTS),
  showDates: flag,
});
