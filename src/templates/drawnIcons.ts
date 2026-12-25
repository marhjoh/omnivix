import { certificationIcons } from "@/src/templates/certifications/certifications";
import type { BannerSettings } from "@/src/templates/types";

/** The Simple Icons a banner draws, as an `icons` setting. */
export function drawnIcons(settings: BannerSettings): string {
  if ("certifications" in settings) return certificationIcons(settings.certifications);
  return "icons" in settings ? settings.icons : "";
}
