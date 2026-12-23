import { LATEST_YEAR } from "@/src/github/contributionYear";
import type { BannerSettings } from "@/src/templates/types";

/** The banner's username, or "" for a template without one. */
export function usernameOf(settings: BannerSettings): string {
  return "username" in settings ? settings.username : "";
}

/** The banner's Year setting. A banner without one shows the last 365 days. */
export function yearOf(settings: BannerSettings): string {
  return "year" in settings ? settings.year : LATEST_YEAR;
}
