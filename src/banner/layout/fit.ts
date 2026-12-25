import {
  BANNER_FORMATS,
  safeAreaOf,
  type BannerBox,
  type BannerFormatId,
  type Box,
  type Rect,
} from "@/src/banner/formats";
import type { Position } from "@/src/banner/layout/position";

/** Fit math for FitContent. It doesn't touch the DOM, so it can be unit tested. */

/** "pending" until `FitContent` has fitted its content with fonts loaded, then "ready". */
export const FIT_STATUS_ATTRIBUTE = "data-banner-fit";

/** Margin around the content on all sides, as a share of the safe area's height. */
const CONTENT_INSET_RATIO = 0.08;

/**
 * The padded box for the content and the logo. It's the format's safe area, or the whole banner,
 * less a margin, so every device shows it.
 */
export function contentBox(banner: BannerBox): Rect {
  const shown = safeAreaOf(banner);
  const inset = Math.round(shown.height * CONTENT_INSET_RATIO);
  return {
    left: shown.left + inset,
    top: shown.top + inset,
    width: Math.max(0, shown.width - 2 * inset),
    height: Math.max(0, shown.height - 2 * inset),
  };
}

export function contentBoxOf(formatId: BannerFormatId): Rect {
  return contentBox(BANNER_FORMATS[formatId]);
}

/** Largest scale at which content of the given natural size fits the box. */
export function fitScale(box: Box, natural: Box): number {
  if (natural.width <= 0 || natural.height <= 0) return 1;
  return Math.min(box.width / natural.width, box.height / natural.height);
}

/** Space between the content and the logo or the credit, as a share of the padded box's height. */
const OVERLAY_GAP_RATIO = 0.025;

const SHRINK_STEP = 0.02;

/** Below this share of its size, the content is hard to read, and covering a part of it is better. */
const SMALLEST_SHRINK = 0.5;

interface ContentPlacement {
  scale: number;
  left: number;
  top: number;
}

/**
 * Places the content so the logo and the credit (`overlays`) don't cover what it draws (`parts`).
 * It first moves up or down as little as needed, and only shrinks when there's no room for that.
 * `parts` are in the content's own pixels, before scaling. The rest is in banner pixels.
 */
export function placeContent({
  box,
  natural,
  scale,
  position,
  parts,
  overlays,
}: {
  box: Rect;
  natural: Box;
  scale: number;
  position: Position;
  parts: readonly Rect[];
  overlays: readonly Rect[];
}): ContentPlacement {
  const at = (scale: number): ContentPlacement => ({
    scale,
    left: box.left + ((box.width - natural.width * scale) * position.x) / 100,
    top: box.top + ((box.height - natural.height * scale) * position.y) / 100,
  });
  for (let share = 1; share >= SMALLEST_SHRINK; share -= SHRINK_STEP) {
    const placement = at(scale * share);
    const top = clearTop(placement, { box, natural, parts, overlays });
    if (top !== undefined) return { ...placement, top };
  }
  return at(scale);
}

/** The top closest to the placement's own where no overlay covers a part, if there is one. */
function clearTop(
  { scale, left, top }: ContentPlacement,
  {
    box,
    natural,
    parts,
    overlays,
  }: { box: Rect; natural: Box; parts: readonly Rect[]; overlays: readonly Rect[] },
): number | undefined {
  const gap = box.height * OVERLAY_GAP_RATIO;
  const blocked = overlays.flatMap((overlay) =>
    parts
      .filter(
        (part) =>
          left + part.left * scale < overlay.left + overlay.width + gap &&
          left + (part.left + part.width) * scale > overlay.left - gap,
      )
      .map((part) => ({
        from: overlay.top - gap - (part.top + part.height) * scale,
        to: overlay.top + overlay.height + gap - part.top * scale,
      })),
  );
  const lowest = box.top + box.height - natural.height * scale;
  return [top, ...blocked.flatMap(({ from, to }) => [from, to])]
    .filter(
      (candidate) =>
        candidate >= Math.min(box.top, top) &&
        candidate <= Math.max(lowest, top) &&
        !blocked.some(({ from, to }) => candidate > from && candidate < to),
    )
    .toSorted((a, b) => Math.abs(a - top) - Math.abs(b - top))[0];
}
