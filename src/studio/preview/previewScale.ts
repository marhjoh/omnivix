import { fitScale } from "@/src/banner/layout/fit";
import { clamp } from "@/src/lib/math";

/**
 * Scale that fits a banner of `content` size inside `available` space without upscaling.
 * The preview renders the banner at its real export size and applies this as a transform,
 * so the preview is an exact miniature of the exported image.
 */
export function previewScale(
  available: { width: number; height: number },
  content: { width: number; height: number },
): number {
  return clamp(fitScale(available, content), 0, 1);
}

/**
 * How a banner fits the whole screen. A wide banner on an upright screen is turned on its side, to
 * use the long side. `padding` is set when the banner would reach the corner that holds the close
 * button, and keeps it clear on the side that costs the least size.
 */
export function fullScreenFit(
  available: { width: number; height: number },
  content: { width: number; height: number },
  cornerSize: number,
): { turned: boolean; scale: number; padding: "paddingRight" | "paddingTop" | null } {
  const turned = available.height > available.width && content.width > content.height;
  const onScreen = turned ? { width: content.height, height: content.width } : content;
  const scale = previewScale(available, onScreen);
  const clearOfCorner =
    (available.width - onScreen.width * scale) / 2 >= cornerSize ||
    (available.height - onScreen.height * scale) / 2 >= cornerSize;
  if (clearOfCorner) return { turned, scale, padding: null };

  const narrower = previewScale({ ...available, width: available.width - cornerSize }, onScreen);
  const shorter = previewScale({ ...available, height: available.height - cornerSize }, onScreen);
  return narrower >= shorter
    ? { turned, scale: narrower, padding: "paddingRight" }
    : { turned, scale: shorter, padding: "paddingTop" };
}

/**
 * The same fit as previewScale, as a CSS width. Only works inside the preview stage, which is a
 * size container. Used until the stage is measured, so the first paint is right.
 */
export function cssFitWidth(content: { width: number; height: number }): string {
  return `min(100cqw, 100cqh * ${content.width / content.height}, ${content.width}px)`;
}
