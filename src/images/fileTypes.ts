export const FILE_TYPES = ["png", "jpeg"] as const;

export type FileType = (typeof FILE_TYPES)[number];

export const DEFAULT_FILE_TYPE: FileType = "png";

export const FILE_TYPE_DETAILS: Record<FileType, { contentType: string; extension: string }> = {
  png: { contentType: "image/png", extension: "png" },
  jpeg: { contentType: "image/jpeg", extension: "jpg" },
};

/** 1× is the platform's exact size. */
export const PIXEL_RATIOS = [1, 2, 3] as const;

export type PixelRatio = (typeof PIXEL_RATIOS)[number];

/** Used by the studio and the export API. The FAQ on the landing page quotes it. */
export const DEFAULT_PIXEL_RATIO: PixelRatio = 3;

/**
 * The highest ratio for image URLs. 2× is sharp on high-density screens, and a 3× photo banner is
 * about 5 MB.
 */
export const IMAGE_URL_PIXEL_RATIO: PixelRatio = 2;
