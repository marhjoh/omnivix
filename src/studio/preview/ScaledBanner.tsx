import { PreviewPhotosContext } from "@/src/banner/Frame";
import type { BannerBox, Rect } from "@/src/banner/formats";
import { PREVIEW_PHOTO_SIZES } from "@/src/studio/studioLayout";
import previewStyles from "@/src/studio/preview/preview.module.css";
import { BannerRenderer } from "@/src/templates/BannerRenderer";
import type { BannerSettings, RenderData, TemplateId } from "@/src/templates/types";

export interface PreviewedBanner {
  label: string;
  frame: BannerBox;
  /** The part of the banner to show: all of it, unless devices crop the format. */
  shown: Rect;
  templateId: TemplateId;
  settings: BannerSettings;
  data: RenderData;
  transparent: boolean;
}

/** The banner at its export size, scaled into its container. One image to screen readers. */
export function ScaledBanner({
  label,
  frame,
  shown,
  scale,
  photoSizes = PREVIEW_PHOTO_SIZES,
  ...banner
}: PreviewedBanner & {
  /** A number, or a CSS expression for one. */
  scale: number | string;
  photoSizes?: string;
}) {
  return (
    <div
      className={previewStyles.scaled}
      role="img"
      aria-label={label}
      style={{
        width: frame.width,
        height: frame.height,
        transform: `scale(${scale}) translate(${-shown.left}px, ${-shown.top}px)`,
      }}
    >
      <PreviewPhotosContext value={photoSizes}>
        <BannerRenderer {...banner} />
      </PreviewPhotosContext>
    </div>
  );
}
