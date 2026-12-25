import { type PointerEvent, useRef, useState } from "react";
import { isDrag } from "@/src/studio/preview/drag/dragFrame";

/**
 * Pointer handlers for a drag. Moves are measured from where the drag started, so the item follows
 * the pointer exactly. `begin` returns the drag's starting data, or null to ignore the press.
 * `move` gets that data and how far the pointer has moved, in banner pixels.
 */
export function usePointerDrag<T>({
  scale,
  begin,
  move,
  end,
}: {
  /** Screen pixels per banner pixel. */
  scale: number;
  begin: () => T | null;
  move: (start: T, delta: { x: number; y: number }) => void;
  end?: () => void;
}) {
  const drag = useRef<{ x: number; y: number; start: T; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);

  const stop = () => {
    drag.current = null;
    setDragging(false);
    end?.();
  };

  return {
    dragging,
    handlers: {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        // Only the primary button. A right-click menu can swallow the pointerup and leave a drag
        // that follows the mouse with no button pressed.
        if (event.button !== 0) return;
        const start = begin();
        if (start === null) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, y: event.clientY, start, moved: false };
        setDragging(true);
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        const current = drag.current;
        if (!current) return;
        const x = event.clientX - current.x;
        const y = event.clientY - current.y;
        current.moved ||= isDrag(x, y);
        if (current.moved) move(current.start, { x: x / scale, y: y / scale });
      },
      onPointerUp: stop,
      onPointerCancel: stop,
    },
  };
}
