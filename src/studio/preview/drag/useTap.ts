import { type MouseEvent, type PointerEvent, useRef } from "react";
import { isDrag } from "@/src/studio/preview/drag/dragFrame";

/**
 * Handlers that call `onTap` for a tap on a touch screen, but not at the end of a drag. A mouse
 * click does nothing, since it's also how a draggable item gets the focus for the arrow keys.
 */
export function useTap(onTap: () => void) {
  const pressed = useRef<{ x: number; y: number } | null>(null);
  return {
    onPointerDown(event: PointerEvent) {
      pressed.current =
        event.pointerType === "mouse" ? null : { x: event.clientX, y: event.clientY };
    },
    onClick(event: MouseEvent) {
      const start = pressed.current;
      pressed.current = null;
      if (start && !isDrag(event.clientX - start.x, event.clientY - start.y)) onTap();
    },
  };
}
