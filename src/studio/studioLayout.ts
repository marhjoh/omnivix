// Layout values for code outside CSS. studio.module.css repeats them because media queries can't
// use CSS variables. Keep the two in sync.

const NARROW = "(max-width: 767px)";
// A short window on a computer isn't one, and keeps its sidebar.
const PHONE_HELD_SIDEWAYS = "(max-height: 500px) and (pointer: coarse)";
const PHONE_CONDITIONS = [NARROW, PHONE_HELD_SIDEWAYS];

/** Phones get the settings as a drawer over the preview instead of a sidebar beside it. */
export const PHONE_QUERY = PHONE_CONDITIONS.join(", ");

/** A real phone, not a narrow window on a computer. */
export const TOUCH_PHONE_QUERY = `${NARROW} and (pointer: coarse), ${PHONE_HELD_SIDEWAYS}`;

/**
 * `sizes` for preview images: the full width on phones, and the width beside the 300px sidebar
 * (`--sidebar-width`).
 */
export const PREVIEW_PHOTO_SIZES = [
  ...PHONE_CONDITIONS.map((condition) => `${condition} 100vw`),
  "calc(100vw - 300px)",
].join(", ");
