import type { CSSProperties, KeyboardEvent } from "react";
import type { Position } from "@/src/banner/layout/position";
import type { Rect } from "@/src/banner/formats";

/**
 * The dashed frame of a drag surface. The frame and the badge only show on hover, on focus and
 * while dragging, so the banner looks clean otherwise. forced-color-adjust-none stops forced colors
 * mode from showing the transparent frame all the time.
 */
export const DRAG_FRAME_CLASS =
  "forced-color-adjust-none group absolute cursor-grab touch-none border-2 border-dashed border-transparent transition-colors duration-(--hover-fade) hover:border-accent focus-visible:border-accent focus-visible:outline-none active:cursor-grabbing active:border-accent";

/** An item snaps to a guide within this many screen pixels. */
export const SNAP_DISTANCE = 6;

const TAP_DISTANCE = 4;

/** `x` and `y` are how far a press has moved, in screen pixels. A shorter move is a tap. */
export function isDrag(x: number, y: number): boolean {
  return Math.hypot(x, y) >= TAP_DISTANCE;
}

/** Space between an item and its dashed frame, in screen pixels. */
const FRAME_GAP = 4;

/** Places a drag surface's frame around its item; hidden until the item is measured. */
export function frameAround(rect: Rect | null): CSSProperties {
  return rect
    ? {
        left: rect.left - FRAME_GAP,
        top: rect.top - FRAME_GAP,
        width: rect.width + 2 * FRAME_GAP,
        height: rect.height + 2 * FRAME_GAP,
      }
    : { visibility: "hidden" };
}

const ACROSS: Record<number, string> = { 0: "left", 50: "center", 100: "right" };
const DOWN: Record<number, string> = { 0: "top", 50: "middle", 100: "bottom" };

/** Where something is, in words: "left, top", or "37% from the left, 20% from the top". */
export function describePosition({ x, y }: Position): string {
  const across = ACROSS[x] ?? `${Math.round(x)}% from the left`;
  const down = DOWN[y] ?? `${Math.round(y)}% from the top`;
  return `${across}, ${down}`;
}

/** The arrow key's direction times its step (2%, or 10% with Shift), or null for other keys. */
export function arrowStep(event: KeyboardEvent): { x: number; y: number } | null {
  const step = event.shiftKey ? 10 : 2;
  return (
    {
      ArrowLeft: { x: -step, y: 0 },
      ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step },
      ArrowDown: { x: 0, y: step },
    }[event.key] ?? null
  );
}
