import { listText } from "@/src/lib/text";

/** Uploaded images are stored inline as data URLs. */
export function isDataUrl(value: string): boolean {
  return value.startsWith("data:");
}

/**
 * True for an image link, as opposed to a preset path or an upload. Links are always https. The
 * studio's link field adds it, and the export loads nothing else (src/export/imageLink.ts).
 */
export function isHttpsUrl(value: string): boolean {
  return /^https:\/\//i.test(value.trim());
}

interface ImageTypeDetails {
  /** The name in messages. Types that share a name, like HEIC and HEIF, are listed once. */
  name: string;
  extensions: readonly string[];
  /** The browser converts it (see `heic2any`), so only uploads can use it, not links. */
  uploadOnly?: boolean;
  /** Only allowed where the setting takes SVG, like the logo. */
  vector?: boolean;
}

/**
 * Every image type Omnivix accepts, by MIME type, in the order messages list them. GIF is left
 * out because it would only animate in the preview.
 */
const IMAGE_TYPE_DETAILS = {
  "image/png": { name: "PNG", extensions: ["png"] },
  "image/jpeg": { name: "JPEG", extensions: ["jpg", "jpeg"] },
  "image/webp": { name: "WebP", extensions: ["webp"] },
  "image/avif": { name: "AVIF", extensions: ["avif"] },
  "image/heic": { name: "HEIC", extensions: ["heic"], uploadOnly: true },
  "image/heif": { name: "HEIC", extensions: ["heif"], uploadOnly: true },
  "image/svg+xml": { name: "SVG", extensions: ["svg"], vector: true },
} as const satisfies Record<string, ImageTypeDetails>;

export type ImageType = keyof typeof IMAGE_TYPE_DETAILS;

/** Every type except the upload-only ones. */
export type LinkImageType = {
  [T in ImageType]: (typeof IMAGE_TYPE_DETAILS)[T] extends { uploadOnly: true } ? never : T;
}[ImageType];

const IMAGE_TYPES = Object.keys(IMAGE_TYPE_DETAILS) as ImageType[];

const DETAILS: Record<ImageType, ImageTypeDetails> = IMAGE_TYPE_DETAILS;

export function uploadImageTypes({ svg }: { svg: boolean }): ImageType[] {
  return IMAGE_TYPES.filter((type) => svg || !DETAILS[type].vector);
}

export function linkImageTypes({ svg }: { svg: boolean }): LinkImageType[] {
  return IMAGE_TYPES.filter(
    (type): type is LinkImageType => !DETAILS[type].uploadOnly && (svg || !DETAILS[type].vector),
  );
}

/** The upload-only types (HEIC), which the browser converts before it can draw them. */
export const HEIC_TYPES = IMAGE_TYPES.filter((type) => DETAILS[type].uploadOnly);

/** The vector types (SVG), drawn onto a canvas when uploaded. */
export const SVG_TYPES = IMAGE_TYPES.filter((type) => DETAILS[type].vector);

/** "PNG, JPEG or WebP" (or "PNG, JPEG and WebP"). */
export function imageTypeNames(
  types: readonly ImageType[],
  conjunction: "or" | "and" = "or",
): string {
  return listText([...new Set(types.map((type) => DETAILS[type].name))], conjunction);
}

/** The file extensions of `types`, without the dot. */
export function imageTypeExtensions(types: readonly ImageType[]): string[] {
  return types.flatMap((type) => DETAILS[type].extensions);
}

/** Ignores case. */
export function hasImageTypeExtension(fileName: string, types: readonly ImageType[]): boolean {
  const name = fileName.toLowerCase();
  return imageTypeExtensions(types).some((extension) => name.endsWith(`.${extension}`));
}
