import "server-only";
import type { ExportRequest } from "@/src/export/request";
import { TEMPLATE_IDS } from "@/src/templates/types";
import { THEMES } from "@/src/theme/theme";
import { Result, Schema } from "effect";
import { fieldIssues, flag, oneOf, type FieldIssue } from "@/src/server/schemaFields";
import { checkTemplateSettings } from "@/src/templates/schemas";
import {
  BANNER_FORMAT_IDS,
  BANNER_FORMATS,
  fileTypeFor,
  fileTypesOf,
  pixelRatiosOf,
} from "@/src/banner/formats";
import { FILE_TYPES, PIXEL_RATIOS, type FileType } from "@/src/images/fileTypes";
import { templateRegistry } from "@/src/templates/registry";

/** Only the request's own fields. The template's schema checks `settings` (schemas.ts). */
const exportRequestSchema = Schema.Struct({
  templateId: oneOf(TEMPLATE_IDS),
  format: oneOf(BANNER_FORMAT_IDS),
  settings: Schema.Record(Schema.String, Schema.Unknown).annotate({ message: "Must be an object" }),
  pixelRatio: Schema.optional(oneOf(PIXEL_RATIOS)),
  fileType: Schema.optional(oneOf(FILE_TYPES)),
  uiTheme: Schema.optional(oneOf(THEMES)),
  transparent: Schema.optional(flag),
}).annotate({ message: "Must be a JSON object" });

const decodeRequest = Schema.decodeUnknownResult(exportRequestSchema, { errors: "all" });

export type ParsedExportRequest = ExportRequest & { fileType: FileType };

/**
 * Checks an export request. Settings start from the template's defaults, so a caller only sends
 * what it changes. Unknown settings are dropped. Without a file type, the format's default is
 * used, like JPEG for Reddit.
 */
export function parseExportRequest(
  body: unknown,
): { ok: true; request: ParsedExportRequest } | { ok: false; issues: FieldIssue[] } {
  const decoded = decodeRequest(body);
  if (Result.isFailure(decoded)) return { ok: false, issues: fieldIssues(decoded.failure.issue) };
  const request = decoded.success;
  const { pixelRatio, format } = request;
  const fileTypes = fileTypesOf(BANNER_FORMATS[format]);
  if (request.fileType !== undefined && !fileTypes.includes(request.fileType)) {
    const message = `Must be ${fileTypes.map((type) => `"${type}"`).join(" or ")} for format "${format}"`;
    return { ok: false, issues: [{ path: "fileType", message }] };
  }
  const fileType = fileTypeFor(BANNER_FORMATS[format], request.fileType);
  if (request.transparent && fileType !== "png") {
    const message = `Must be false for file type "${fileType}", which has no transparency`;
    return { ok: false, issues: [{ path: "transparent", message }] };
  }
  const ratios = pixelRatiosOf(BANNER_FORMATS[format], fileType);
  if (pixelRatio !== undefined && !ratios.includes(pixelRatio)) {
    const message = `Must be ${ratios.join(" or ")} for format "${format}" with file type "${fileType}"`;
    return { ok: false, issues: [{ path: "pixelRatio", message }] };
  }
  const merged = {
    ...templateRegistry[request.templateId].initialSettings,
    ...request.settings,
    format,
  };
  if (request.transparent && request.settings.backgroundImage) {
    const message = "Must be false with a background image";
    return { ok: false, issues: [{ path: "transparent", message }] };
  }
  const checked = checkTemplateSettings(request.templateId, merged);
  if (!checked.ok) return { ok: false, issues: checked.issues };
  return { ok: true, request: { ...request, fileType, settings: checked.settings } };
}
