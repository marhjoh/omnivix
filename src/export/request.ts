import type { BannerFormatId } from "@/src/banner/formats";
import type { Theme } from "@/src/theme/theme";
import type { FileType, PixelRatio } from "@/src/images/fileTypes";
import type { BannerSettings, TemplateId } from "@/src/templates/types";

/**
 * The export API's request body. The studio sends the same shape (src/studio/export/useBannerExport.ts).
 */
export interface ExportRequest {
  templateId: TemplateId;
  format: BannerFormatId;
  settings: BannerSettings;
  pixelRatio?: PixelRatio;
  /** PNG when left out, or the format's first file type if it doesn't take PNG. */
  fileType?: FileType;
  /** Matches the studio's theme, so the export looks like the preview. */
  uiTheme?: Theme;
  /** Leaves out the theme's background color. PNG only, since JPEG has no transparency. */
  transparent?: boolean;
}
