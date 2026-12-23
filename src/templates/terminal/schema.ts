import "server-only";
import { Schema } from "effect";
import { TERMINAL_TEXT_MAX_LENGTH } from "@/src/templates/terminal/terminal";
import { flag, text, textUpTo } from "@/src/server/schemaFields";
import {
  bannerFields,
  contentSize,
  githubUsername,
  textColor,
} from "@/src/templates/sharedSchemas";

const terminalText = text.check(textUpTo(TERMINAL_TEXT_MAX_LENGTH));

export const terminalSchema = Schema.Struct({
  ...bannerFields,
  contentSize,
  username: githubUsername,
  showAvatar: flag,
  role: terminalText,
  location: terminalText,
  editor: terminalText,
  shell: terminalText,
  os: terminalText,
  keyColor: textColor,
  showRepoCount: flag,
  showStarCount: flag,
  showFollowerCount: flag,
  showContributionCount: flag,
  showStreak: flag,
  showLanguages: flag,
  showColorBlocks: flag,
  showWindow: flag,
});
