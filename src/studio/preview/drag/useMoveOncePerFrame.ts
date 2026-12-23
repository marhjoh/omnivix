import { useEffect, useRef } from "react";
import type { Position } from "@/src/banner/layout/position";

/** Applies moves once per frame, since pointer events can fire faster than the screen updates. */
export function useMoveOncePerFrame(onMove: (position: Position) => void) {
  const moveFrame = useRef<number | null>(null);
  const pending = useRef<Position | null>(null);

  useEffect(() => () => cancelAnimationFrame(moveFrame.current ?? 0), []);

  return (next: Position) => {
    pending.current = next;
    moveFrame.current ??= requestAnimationFrame(() => {
      moveFrame.current = null;
      onMove(pending.current!);
    });
  };
}
