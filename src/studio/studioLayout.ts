// Layout values for code outside CSS. studio.module.css repeats them because media queries can't
// use CSS variables. Keep the two in sync.

// The height is for phones held sideways.
const PHONE_CONDITIONS = ["(max-width: 767px)", "(max-height: 500px)"];

/** Phones get the settings as a drawer over the preview instead of a sidebar beside it. */
export const PHONE_QUERY = PHONE_CONDITIONS.join(", ");

/**
 * `sizes` for preview images: the full width on phones, and the width beside the 300px sidebar
 * (`--sidebar-width`).
 */
export const PREVIEW_PHOTO_SIZES = [
  ...PHONE_CONDITIONS.map((condition) => `${condition} 100vw`),
  "calc(100vw - 300px)",
].join(", ");
