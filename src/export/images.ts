import "server-only";
import { Effect } from "effect";
import type { ExportRequest } from "@/src/export/request";
import type { BannerSettings } from "@/src/templates/types";
import { UnusableImage } from "@/src/export/errors";
import { fetchImageLink, ImageLinkError, type ImageBytes } from "@/src/export/imageLink";
import { BACKGROUND_UPLOAD, LOGO_UPLOAD, PHOTO_UPLOAD } from "@/src/images/uploadLimits";
import {
  imageTypeNames,
  isDataUrl,
  linkImageTypes,
  type LinkImageType,
} from "@/src/images/imageSource";
import { isOneOf } from "@/src/lib/isOneOf";

/** Types the export draws as they are, for processed uploads and background and photo links. */
const RASTER_TYPES = linkImageTypes({ svg: false });

type ImageSettingKey = "backgroundImage" | "logoImage" | "photoImage";

/** A banner's settings, read as image settings. Only the intro banner has a photo. */
type WithImages = BannerSettings & Partial<Record<ImageSettingKey, string>>;

/**
 * The banner's image settings. An upload (data URL) or a link is taken out of the payload, and the
 * render page loads it from `path` instead. No route serves that path. Playwright answers the
 * request from memory (see `captureBanner`). This way an upload never has to fit in the render
 * URL's token, and Playwright never loads a link itself.
 */
const EXPORT_IMAGES: ReadonlyArray<{
  key: ImageSettingKey;
  /** The image's name in messages. */
  name: string;
  path: string;
  maxUploadBytes: number;
  linkTypes: readonly LinkImageType[];
  /** Built-in images (src/banner/backgroundPresets.ts), used as they are. */
  presets?: RegExp;
}> = [
  {
    key: "backgroundImage",
    name: "background",
    path: "/__export/background",
    maxUploadBytes: BACKGROUND_UPLOAD.maxBytes,
    linkTypes: RASTER_TYPES,
    presets: /^\/backgrounds\/[a-z0-9-]+\.(?:avif|svg)$/,
  },
  {
    key: "logoImage",
    name: "logo",
    path: "/__export/logo",
    maxUploadBytes: LOGO_UPLOAD.maxBytes,
    // Most logos are SVG. The render page shows it as an image, which can't run scripts.
    linkTypes: linkImageTypes({ svg: true }),
  },
  {
    key: "photoImage",
    name: "photo",
    path: "/__export/photo",
    maxUploadBytes: PHOTO_UPLOAD.maxBytes,
    linkTypes: RASTER_TYPES,
  },
];

/** The file types a link in image setting `key` can be, e.g. "PNG, JPEG, WebP or AVIF". */
export function linkTypeNamesOf(key: ImageSettingKey): string {
  return imageTypeNames(EXPORT_IMAGES.find((image) => image.key === key)!.linkTypes);
}

/**
 * Processed uploads are WebP, PNG or JPEG (src/images/processUpload.ts), but any of RASTER_TYPES is
 * accepted.
 */
const DATA_URL_PATTERN = /^data:([^;,]+);base64,([A-Za-z0-9+/]+={0,2})$/;

/** An uploaded or linked image, and where the render page loads it from. */
export interface ExportImage extends ImageBytes {
  path: string;
}

type ImageSlot = (typeof EXPORT_IMAGES)[number];

/** How long a link may take to download, redirects included. */
const LINK_TIMEOUT = "5 seconds";

/** Downloads a link with `fetchImageLink`. A timeout or the export's deadline cancels it. */
function downloadLink(link: string, types: readonly LinkImageType[]) {
  return Effect.tryPromise({
    try: (signal) => fetchImageLink(link, types, signal),
    catch: (cause) => cause,
  }).pipe(
    Effect.catch((cause) =>
      cause instanceof ImageLinkError
        ? Effect.fail(new UnusableImage({ message: cause.message }))
        : Effect.die(cause),
    ),
    Effect.timeoutOrElse({
      duration: LINK_TIMEOUT,
      orElse: () =>
        Effect.fail(new UnusableImage({ message: "The image link took too long to load." })),
    }),
  );
}

/** Returns null when the setting stays as it is, or the image to serve at its `path`. */
const resolveImage = Effect.fnUntraced(function* (
  value: string | undefined,
  { name, path, maxUploadBytes, linkTypes, presets }: ImageSlot,
): Effect.fn.Return<ExportImage | null, UnusableImage> {
  if (!value || presets?.test(value)) return null;

  if (isDataUrl(value)) {
    const match = DATA_URL_PATTERN.exec(value);
    if (!match || !isOneOf(RASTER_TYPES, match[1])) {
      return yield* new UnusableImage({ message: `The uploaded ${name} isn't a supported image.` });
    }
    const body = Buffer.from(match[2], "base64");
    if (body.length > maxUploadBytes) {
      return yield* new UnusableImage({
        message: `The uploaded ${name} is too large. Try a smaller image.`,
      });
    }
    return { path, contentType: match[1], body };
  }

  // Plain http links go to the download too. It has the error message for them.
  if (/^https?:\/\//i.test(value.trim())) {
    return { path, ...(yield* downloadLink(value, linkTypes)) };
  }

  return yield* new UnusableImage({ message: `Unsupported ${name} image.` });
});

/**
 * Replaces each upload or link in the payload with its `path`, without downloading anything. This
 * lets the caller check the render URL's length before any download.
 */
export function withImagePaths<T extends ExportRequest>(payload: T): T {
  const settings: WithImages = { ...payload.settings };
  for (const { key, path, presets } of EXPORT_IMAGES) {
    const value = settings[key];
    if (value && !presets?.test(value)) settings[key] = path;
  }
  return { ...payload, settings };
}

/**
 * Prepares the payload's images for export. Uploads and links come back as bytes, and the payload
 * gets their `path` instead. Links are downloaded here with `fetchImageLink`. Presets stay as they
 * are. Anything else fails with `UnusableImage`.
 */
export const resolveExportImages = Effect.fnUntraced(function* <T extends ExportRequest>(
  payload: T,
): Effect.fn.Return<{ payload: T; images: ExportImage[] }, UnusableImage> {
  const settings: WithImages = { ...payload.settings };
  const resolved = yield* Effect.all(
    EXPORT_IMAGES.map((slot) => resolveImage(settings[slot.key], slot)),
    { concurrency: "unbounded" },
  );
  const images: ExportImage[] = [];
  for (const [index, image] of resolved.entries()) {
    if (!image) continue;
    settings[EXPORT_IMAGES[index].key] = image.path;
    images.push(image);
  }
  return { payload: { ...payload, settings }, images };
});
