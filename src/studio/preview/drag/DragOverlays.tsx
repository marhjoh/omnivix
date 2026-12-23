import { type PropsWithChildren, useState } from "react";

/**
 * Announces `text` (e.g. "logo: left, top") to screen readers when the item moves. While `quiet` is
 * set during a drag, it waits until the drag ends. A click that doesn't move anything stays silent.
 */
export function PositionStatus({ text, quiet }: { text: string; quiet: boolean }) {
  const [initial] = useState(text);
  const [said, setSaid] = useState("");
  if (!quiet && text !== said && (said || text !== initial)) setSaid(text);
  return (
    <span className="sr-only" aria-live="polite">
      {said}
    </span>
  );
}

/** A guide line across the preview where a dragged item has snapped, at `at` screen pixels. */
export function SnapGuide({ axis, at }: { axis: "x" | "y"; at: number }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute z-20 bg-accent forced-color-adjust-none ${
        axis === "x" ? "inset-y-0 w-px" : "inset-x-0 h-px"
      }`}
      style={axis === "x" ? { left: at } : { top: at }}
    />
  );
}

/** Says what dragging moves, in the frame's top left corner. */
export function DragBadge({ children }: PropsWithChildren) {
  return (
    <span className="pointer-events-none absolute top-1 left-1 rounded-md bg-accent-fill px-2 py-0.5 text-[0.6875rem] font-medium whitespace-nowrap text-white opacity-0 transition-opacity duration-(--hover-fade) group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100">
      {children}
    </span>
  );
}
