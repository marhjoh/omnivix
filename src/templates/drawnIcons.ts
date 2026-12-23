import { certificationIcons } from "@/src/templates/certifications/certifications";
import type { BannerSettings } from "@/src/templates/types";

/**
 * The Simple Icons a banner draws, as an `icons` setting. The intro banner's hidden icons aren't
 * included, so a failed load can't block a banner without them.
 */
export function drawnIcons(settings: BannerSettings): string {
  if ("certifications" in settings) return certificationIcons(settings.certifications);
  if ("showIcons" in settings && !settings.showIcons) return "";
  return "icons" in settings ? settings.icons : "";
}
