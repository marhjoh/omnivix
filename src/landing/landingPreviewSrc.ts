import type { TemplateId } from "@/src/templates/types";

/** Public URL for the template's preview image: an exported banner as WebP at 2× (3168px wide). */
export function landingPreviewSrc(templateId: TemplateId): string {
  return `/landing/${templateId}.webp`;
}
