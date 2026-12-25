import { useState, type CSSProperties } from "react";
import {
  BANNER_FORMATS,
  bannerViews,
  shownView,
  viewRect,
  type BannerFormatId,
  type BannerView,
} from "@/src/banner/formats";
import { templateRegistry } from "@/src/templates/registry";
import type { BannerSettings, RenderData, TemplateId } from "@/src/templates/types";
import type { PreviewContentState, PreviewProblem } from "@/src/studio/preview/types";
import { previewLoadingMessage } from "@/src/studio/preview/previewContentState";
import { PreviewStatus } from "@/src/studio/preview/PreviewStatus";
import previewStyles from "@/src/studio/preview/preview.module.css";
import { cssFitWidth, previewScale } from "@/src/studio/preview/previewScale";
import { useElementSize } from "@/src/studio/preview/useElementSize";
import { BackgroundDragSurface } from "@/src/studio/preview/drag/BackgroundDragSurface";
import { PlacementDragSurface } from "@/src/studio/preview/drag/PlacementDragSurface";
import type { Position } from "@/src/banner/layout/position";
import { FullScreenButton, FullScreenPreview } from "@/src/studio/preview/FullScreenPreview";
import { ScaledBanner } from "@/src/studio/preview/ScaledBanner";
import { useTap } from "@/src/studio/preview/drag/useTap";
import { TOUCH_PHONE_QUERY } from "@/src/studio/studioLayout";
import { useMediaQuery } from "@/src/ui/useMediaQuery";
import { PreviewViewToggle } from "@/src/studio/preview/PreviewViewToggle";
import { ExportProgress } from "@/src/studio/export/ExportProgress";

export interface PlacementAdjust {
  /** The attribute that marks the item in the banner, e.g. `BANNER_CONTENT_ATTRIBUTE`. */
  target: string;
  /** What the item is called, e.g. "content". */
  name: string;
  position: Position;
  onMove: (position: Position) => void;
}

/** The end of the preview's label for each device view. */
const VIEW_LABELS: Record<BannerView, string> = {
  phone: "as phones show it",
  desktop: "as desktop shows it",
  tv: "the full image TVs show",
};

export function PreviewArtboard({
  templateId,
  format,
  view,
  onViewChange,
  settings,
  data,
  previewState,
  problem,
  missingSetting,
  exporting,
  transparent,
  onRetry,
  onChangeUsername,
  onEditSetting,
  backgroundAdjust,
  placements,
}: {
  templateId: TemplateId;
  format: BannerFormatId;
  /** The device crop to show, for formats that devices crop. Others show the whole banner. */
  view: BannerView;
  onViewChange: (view: BannerView) => void;
  settings: BannerSettings;
  data: RenderData;
  previewState: PreviewContentState;
  /** Shown in place of the banner when `previewState` is "error". */
  problem: PreviewProblem | null;
  /** What the banner waits for when `previewState` is "empty": "username", or a setting's key. */
  missingSetting: string | undefined;
  /** While true, the preview shows export progress and nothing can be dragged. */
  exporting: boolean;
  /** Shows the banner without its background color, over a checkerboard. */
  transparent: boolean;
  onRetry: () => void;
  onChangeUsername: () => void;
  /** Opens the setting's dialog, or puts the cursor in its field in the sidebar. */
  onEditSetting: (key: string) => void;
  /** Set when the banner has a background that can be moved. */
  backgroundAdjust?: {
    position: Position;
    zoom: number;
    onMove: (position: Position) => void;
  };
  /**
   * The items that can be dragged, such as the content and the logo. In the banner's order, so
   * later ones are on top where they overlap.
   */
  placements: PlacementAdjust[];
}) {
  const dims = BANNER_FORMATS[format];
  const { meta, initialSettings } = templateRegistry[templateId];
  const [stageRef, available] = useElementSize<HTMLDivElement>();
  const [fullScreenOpen, setFullScreenOpen] = useState(false);
  const openFullScreen = () => setFullScreenOpen(true);
  const tap = useTap(openFullScreen);
  const views = bannerViews(dims);
  const activeView = shownView(dims, view);
  // The part of the banner the preview shows: all of it, unless devices crop the format.
  const shown = viewRect(dims, activeView);
  const scale = available ? previewScale(available, shown) : null;

  // Until the stage is measured, CSS does the same fit using the stage as a size container. That
  // way the banner has its final size from the first paint, before the page's JavaScript runs.
  // tan(atan2(a, b)) turns a / b into a unitless number, which scale() needs.
  const fitWidth = cssFitWidth(shown);
  const artboardStyle: CSSProperties =
    scale === null
      ? { width: fitWidth, aspectRatio: `${shown.width} / ${shown.height}` }
      : { width: shown.width * scale, height: shown.height * scale };
  const bannerScale = scale === null ? `tan(atan2(${fitWidth}, ${shown.width}px))` : String(scale);

  const banner = {
    label: `${meta.title} preview, ${dims.label}${views.length ? `, ${VIEW_LABELS[activeView]}` : ""}`,
    frame: dims,
    shown,
    templateId,
    settings,
    data,
    transparent,
  };
  // Only phones need it. Other screens already show the banner large enough to read.
  const isTouchPhone = useMediaQuery(TOUCH_PHONE_QUERY);
  const canOpenFullScreen = isTouchPhone && previewState === "ready";

  return (
    <>
      <div ref={stageRef} className={previewStyles.stage}>
        <div
          style={artboardStyle}
          className="omnivix-artboard"
          data-state={previewState}
          data-transparent={transparent || undefined}
          {...(canOpenFullScreen && tap)}
        >
          {previewState === "ready" ? (
            <>
              <ScaledBanner {...banner} scale={bannerScale} />
              {/* No dragging during an export. The file uses the positions from the click. */}
              {scale !== null && !exporting && (
                <>
                  {backgroundAdjust && (
                    <BackgroundDragSurface {...backgroundAdjust} frame={dims} scale={scale} />
                  )}
                  {placements.map((placement) => (
                    <PlacementDragSurface
                      key={placement.target}
                      {...placement}
                      frame={dims}
                      shown={shown}
                      scale={scale}
                    />
                  ))}
                </>
              )}
              <ExportProgress running={exporting} />
            </>
          ) : (
            <PreviewStatus
              previewState={previewState}
              problem={problem}
              missingSetting={missingSetting}
              loadingMessage={previewLoadingMessage(meta.githubData, "feed" in initialSettings)}
              onRetry={onRetry}
              onChangeUsername={onChangeUsername}
              onEditSetting={onEditSetting}
            />
          )}
        </div>
        {canOpenFullScreen && (
          <FullScreenButton
            stageHeight={available?.height}
            bannerHeight={shown.height * (scale ?? 0)}
            onClick={openFullScreen}
          />
        )}
      </div>
      <FullScreenPreview
        open={fullScreenOpen}
        onClose={() => setFullScreenOpen(false)}
        banner={banner}
      />
      {views.length ? (
        <PreviewViewToggle views={views} view={activeView} onChange={onViewChange} />
      ) : null}
    </>
  );
}
