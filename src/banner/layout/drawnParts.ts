import type { Rect } from "@/src/banner/formats";

/** An element's box in the pixels of `parent`, which may be scaled with a transform. */
export function rectWithin(parent: HTMLElement, element: Element | Range): Rect {
  const outer = parent.getBoundingClientRect();
  const inner = element.getBoundingClientRect();
  const scale = outer.width / parent.offsetWidth;
  return {
    left: (inner.left - outer.left) / scale,
    top: (inner.top - outer.top) / scale,
    width: inner.width / scale,
    height: inner.height / scale,
  };
}

/**
 * The boxes of what `content` really draws: images, cards and text. The empty space between them,
 * like the one next to a profile's name, isn't part of it.
 */
export function drawnParts(content: HTMLElement): Rect[] {
  return [...content.querySelectorAll("*")].flatMap((element) => {
    if (element instanceof SVGElement && element.ownerSVGElement) return [];
    if (element.matches("img, svg") || hasFrame(element)) return [rectWithin(content, element)];
    if (!hasText(element)) return [];
    const text = document.createRange();
    text.selectNodeContents(element);
    return [rectWithin(content, text)];
  });
}

function hasFrame(element: Element): boolean {
  const { backgroundColor, borderTopWidth } = getComputedStyle(element);
  return backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(borderTopWidth) > 0;
}

function hasText(element: Element): boolean {
  return [...element.childNodes].some(
    (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
  );
}
