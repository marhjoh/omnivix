import { useRef, type KeyboardEvent } from "react";
import {
  backgroundPanRange,
  dragBackgroundPosition,
  nudgeBackgroundPosition,
} from "@/src/banner/background";
import type { Position } from "@/src/banner/layout/position";
import { BANNER_BACKGROUND_ATTRIBUTE } from "@/src/banner/layout/placement";
import { arrowStep, DRAG_FRAME_CLASS, describePosition } from "@/src/studio/preview/drag/dragFrame";
import { DragBadge, PositionStatus } from "@/src/studio/preview/drag/DragOverlays";
import { useMoveOncePerFrame } from "@/src/studio/preview/drag/useMoveOncePerFrame";
import { usePointerDrag } from "@/src/studio/preview/drag/usePointerDrag";
import type { BannerBox } from "@/src/banner/formats";

/**
 * Covers the preview whenever the banner has a background. Drag to move the background, or focus
 * the surface and use the arrow keys. The content and logo have their own surfaces on top
 * (`PlacementDragSurface`).
 */
export function BackgroundDragSurface({
  position,
  zoom,
  frame,
  scale,
  onMove,
}: {
  position: Position;
  zoom: number;
  frame: BannerBox;
  scale: number;
  onMove: (position: Position) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const scheduleMove = useMoveOncePerFrame(onMove);

  function panRange() {
    const img = ref.current?.parentElement?.querySelector<HTMLImageElement>(
      `img[${BANNER_BACKGROUND_ATTRIBUTE}]`,
    );
    if (!img?.naturalWidth) return null;
    return backgroundPanRange(frame, { width: img.naturalWidth, height: img.naturalHeight }, zoom);
  }

  const pointer = usePointerDrag({
    scale,
    begin: () => position,
    move: (from, delta) => {
      const range = panRange();
      if (range) scheduleMove(dragBackgroundPosition(from, delta, range));
    },
  });

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = arrowStep(event);
    if (!step) return;
    event.preventDefault();
    const range = panRange();
    if (range) onMove(nudgeBackgroundPosition(position, step, range));
  }

  return (
    <div
      ref={ref}
      tabIndex={0}
      role="application"
      aria-label="Background position. Drag or use the arrow keys to move it."
      {...pointer.handlers}
      onKeyDown={onKeyDown}
      className={`${DRAG_FRAME_CLASS} inset-0 z-10 rounded-[inherit]`}
    >
      <DragBadge>Drag to move background</DragBadge>
      <PositionStatus text={`background: ${describePosition(position)}`} quiet={pointer.dragging} />
    </div>
  );
}
