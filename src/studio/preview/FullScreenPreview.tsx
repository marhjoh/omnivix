import { Maximize2 } from "lucide-react";
import { CLOSE_BUTTON_ROOM, FullScreenDialog } from "@/src/ui/overlays/FullScreenDialog";
import { fullScreenFit } from "@/src/studio/preview/previewScale";
import { ScaledBanner, type PreviewedBanner } from "@/src/studio/preview/ScaledBanner";
import previewStyles from "@/src/studio/preview/preview.module.css";
import { useElementSize } from "@/src/studio/preview/useElementSize";

/** The button's height and the gap above it (`.fullScreenButton`). */
const BUTTON_ROOM = 56;

/** Sits just below the banner. Without room there, only screen readers get it. */
export function FullScreenButton({
  stageHeight,
  bannerHeight,
  onClick,
}: {
  stageHeight: number | undefined;
  bannerHeight: number;
  onClick: () => void;
}) {
  const bannerBottom = ((stageHeight ?? 0) + bannerHeight) / 2;
  const hasRoom = stageHeight !== undefined && bannerBottom + BUTTON_ROOM <= stageHeight;
  return (
    <button
      type="button"
      aria-label="Open full screen"
      className={hasRoom ? `btn-secondary ${previewStyles.fullScreenButton}` : "sr-only"}
      style={hasRoom ? { top: bannerBottom } : undefined}
      onClick={onClick}
    >
      <Maximize2 size={16} aria-hidden />
    </button>
  );
}

// An upright screen turns a wide banner on its side, so its photo is as long as the screen is tall.
const PHOTO_SIZES = "(orientation: portrait) 100vh, 100vw";

export function FullScreenPreview({
  open,
  onClose,
  banner,
}: {
  open: boolean;
  onClose: () => void;
  banner: PreviewedBanner;
}) {
  return (
    <FullScreenDialog open={open} onClose={onClose} label="Full screen preview">
      <LargeBanner banner={banner} />
    </FullScreenDialog>
  );
}

function LargeBanner({ banner }: { banner: PreviewedBanner }) {
  const [ref, available] = useElementSize<HTMLDivElement>();
  const { shown, transparent } = banner;
  const fit = available && fullScreenFit(available, shown, CLOSE_BUTTON_ROOM);
  const width = shown.width * (fit?.scale ?? 0);
  const height = shown.height * (fit?.scale ?? 0);
  return (
    <div ref={ref} className="h-full">
      {fit && (
        <div
          className="flex h-full items-center justify-center"
          style={fit.padding ? { [fit.padding]: CLOSE_BUTTON_ROOM } : undefined}
        >
          <div
            className="omnivix-artboard"
            data-transparent={transparent || undefined}
            style={fit.turned ? { width: height, height: width } : { width, height }}
          >
            {/* Turned a quarter clockwise around its top left corner, then moved back into view. */}
            <div
              className="absolute top-0 left-0 origin-top-left"
              style={
                fit.turned ? { transform: `translateX(${height}px) rotate(90deg)` } : undefined
              }
            >
              <ScaledBanner {...banner} scale={fit.scale} photoSizes={PHOTO_SIZES} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
