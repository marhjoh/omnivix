import { type PointerEvent, useRef } from "react";
import { isDrag } from "@/src/studio/preview/drag/dragFrame";

export function useTap(onTap: () => void) {
  const pressed = useRef<{ x: number; y: number } | null>(null);
  return {
    onPointerDown(event: PointerEvent) {
      pressed.current = { x: event.clientX, y: event.clientY };
    },
    onPointerMove(event: PointerEvent) {
      const start = pressed.current;
      if (start && isDrag(event.clientX - start.x, event.clientY - start.y)) pressed.current = null;
    },
    onClick() {
      if (pressed.current) onTap();
      pressed.current = null;
    },
  };
}
