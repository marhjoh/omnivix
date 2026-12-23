import type { FileType } from "@/src/images/fileTypes";
import { fileTypeFor, fileTypesOf, type BannerFormat } from "@/src/banner/formats";

/** The studio's download tiles, one per file type. Transparent is a PNG without the theme's background color. */
export const DOWNLOAD_FILE_TYPES = ["png", "jpeg", "transparent"] as const;

export type DownloadFileType = (typeof DOWNLOAD_FILE_TYPES)[number];

export const DOWNLOAD_FILE_TYPE_DETAILS: Record<
  DownloadFileType,
  {
    label: string;
    hint: string;
    /** For "Download …" on the button. */
    name: string;
    file: FileType;
    transparent?: boolean;
  }
> = {
  png: { label: "PNG", hint: "Best quality", name: "PNG", file: "png" },
  jpeg: { label: "JPEG", hint: "Smaller file", name: "JPEG", file: "jpeg" },
  transparent: {
    label: "Transparent",
    hint: "No background",
    name: "transparent PNG",
    file: "png",
    transparent: true,
  },
};

/** Reddit only takes JPEG, and a banner with a background image can't be transparent. */
export function canDownloadAs(
  banner: BannerFormat,
  fileType: DownloadFileType,
  hasBackgroundImage: boolean,
): boolean {
  const { file, transparent } = DOWNLOAD_FILE_TYPE_DETAILS[fileType];
  return fileTypesOf(banner).includes(file) && !(transparent && hasBackgroundImage);
}

/** The saved choice, or the closest one the banner can take: JPEG for Reddit, else PNG. */
export function shownDownloadFileType(
  banner: BannerFormat,
  fileType: DownloadFileType,
  hasBackgroundImage: boolean,
): DownloadFileType {
  return canDownloadAs(banner, fileType, hasBackgroundImage)
    ? fileType
    : fileTypeFor(banner, DOWNLOAD_FILE_TYPE_DETAILS[fileType].file);
}
