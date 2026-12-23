import { DEFAULT_CONTENT_SIZE } from "@/src/banner/layout/contentSize";
import type { SettingField, TemplateDefinition } from "@/src/templates/types";
import type { TemplateSettings } from "@/src/templates/schemas";
import { TERMINAL_TEXT_MAX_LENGTH, TERMINAL_TEXT_ROWS } from "@/src/templates/terminal/terminal";
import { TEXT_COLOR_OPTIONS } from "@/src/banner/textColors";
import {
  alignmentField,
  backgroundField,
  bannerInitialSettings,
  contentSizeField,
  overlayFields,
  formatField,
} from "@/src/templates/sharedFields";

export const terminalDefinition: TemplateDefinition<TemplateSettings["terminal"]> = {
  meta: {
    id: "terminal",
    title: "Terminal Banner",
    description: "Your terminal-style GitHub summary",
    needsUsername: true,
    githubData: ["user", "contributions", "repos"],
  },
  highlights: ["role", "editor", "showStarCount", "showContributionCount", "showLanguages"],
  schema: [
    formatField,
    backgroundField,
    alignmentField,
    contentSizeField,
    { key: "keyColor", label: "Key color", type: "colorPicker", options: TEXT_COLOR_OPTIONS },
    ...TERMINAL_TEXT_ROWS.map(({ key, label }): SettingField<TemplateSettings["terminal"]> => ({
      key,
      label,
      type: "text",
      maxLength: TERMINAL_TEXT_MAX_LENGTH,
    })),
    { key: "showAvatar", label: "Profile photo", type: "toggle" },
    { key: "showRepoCount", label: "Repos", type: "toggle" },
    { key: "showStarCount", label: "Stars", type: "toggle" },
    { key: "showFollowerCount", label: "Followers", type: "toggle" },
    { key: "showContributionCount", label: "Contributions", type: "toggle" },
    { key: "showStreak", label: "Streak", type: "toggle" },
    { key: "showLanguages", label: "Languages", type: "toggle" },
    { key: "showColorBlocks", label: "Color blocks", type: "toggle" },
    { key: "showWindow", label: "Window", type: "toggle" },
    ...overlayFields,
  ],
  initialSettings: {
    ...bannerInitialSettings,
    contentSize: DEFAULT_CONTENT_SIZE,
    username: "",
    showAvatar: true,
    role: "Developer",
    location: "",
    editor: "VS Code",
    shell: "zsh",
    os: "macOS",
    keyColor: "blue",
    showRepoCount: true,
    showStarCount: true,
    showFollowerCount: true,
    showContributionCount: true,
    showStreak: true,
    showLanguages: true,
    showColorBlocks: true,
    showWindow: true,
  },
};
