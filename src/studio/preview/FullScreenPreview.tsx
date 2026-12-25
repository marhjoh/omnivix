import { Maximize2 } from "lucide-react";
import { CLOSE_BUTTON_ROOM, FullScreenDialog } from "@/src/ui/overlays/FullScreenDialog";
import { fullScreenFit } from "@/src/studio/preview/previewScale";
import { ScaledBanner, type PreviewedBanner } from "@/src/studio/preview/ScaledBanner";
import previewStyles from "@/src/studio/preview/preview.module.css";
import { useElementSize } from "@/src/studio/preview/useElementSize";

/** The button's height and the gap above it (`.fullScreenButton`). */
const BUTTON_ROOM = 56;

/** Sits just below the banner. A banner that fills the stage's height leaves no room for it. */
export function FullScreenButton({
  stageHeight,
  bannerHeight,
  onClick,
}: {
  /** Undefined until the stage is measured. */
  stageHeight: number | undefined;
  bannerHeight: number;
  onClick: () => void;
}) {
  if (stageHeight === undefined) return null;
  const bannerBottom = (stageHeight + bannerHeight) / 2;
  if (bannerBottom + BUTTON_ROOM > stageHeight) return null;
  return (
    <button
      type="button"
      aria-label="Open full screen"
      className={`btn-secondary ${previewStyles.fullScreenButton}`}
      style={{ top: bannerBottom }}
      onClick={onClick}
    >
      <Maximize2 size={16} aria-hidden />
    </button>
  );
}

/** The banner as large as the screen allows. */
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
              <ScaledBanner {...banner} scale={fit.scale} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
