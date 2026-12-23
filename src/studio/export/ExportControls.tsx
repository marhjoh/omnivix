import { useId } from "react";
import { Copy, Download } from "lucide-react";
import { PIXEL_RATIOS, type PixelRatio } from "@/src/images/fileTypes";
import { pixelRatioFor, pixelRatiosOf, type BannerFormat } from "@/src/banner/formats";
import {
  canDownloadAs,
  DOWNLOAD_FILE_TYPE_DETAILS,
  DOWNLOAD_FILE_TYPES,
  shownDownloadFileType,
  type DownloadFileType,
} from "@/src/banner/downloadFileTypes";
import { backgroundFromSettings } from "@/src/banner/background";
import { DropdownChevron } from "@/src/ui/overlays/Dropdown";
import { Spinner } from "@/src/ui/Spinner";
import { useDisclosure } from "@/src/ui/overlays/useDisclosure";
import { TileGroup } from "@/src/studio/fields/TileGroup";
import { EmbedLinks } from "@/src/studio/export/EmbedLinks";
import { PanelAction, PanelActionGroup } from "@/src/studio/export/PanelAction";
import type { ExportKind } from "@/src/studio/export/useBannerExport";
import type { BannerSettings, TemplateId } from "@/src/templates/types";
import type { Theme } from "@/src/theme/theme";
import controls from "@/src/studio/controls.module.css";

function ChoiceTile({ label, hint }: { label: string; hint: string }) {
  return (
    <>
      <span className="font-semibold">{label}</span>
      <span className={controls.tileHint}>{hint}</span>
    </>
  );
}

/**
 * The Download button with its options panel, for the right side of the studio header. The panel
 * holds resolution, file type and the Copy, Embed and Share groups, so the header only needs one
 * button.
 */
export function ExportControls({
  onDownload,
  onCopy,
  onCopyEmbed,
  banner,
  exporting,
  exportBlocked,
  pixelRatio,
  onPixelRatioChange,
  fileType,
  onFileTypeChange,
  bannerFormat,
}: {
  onDownload: () => void;
  onCopy: () => void;
  onCopyEmbed: (text: string, name: string) => void;
  /** The banner the embed URL points to. */
  banner: { templateId: TemplateId; settings: BannerSettings; uiTheme: Theme };
  /** The export that's running. Both buttons wait until it's done. */
  exporting: ExportKind | null;
  /** Nothing to export yet, or the banner has a problem. Disables Copy and Download. */
  exportBlocked: boolean;
  /** The saved choice. If the banner format doesn't allow it, its largest ratio is used. */
  pixelRatio: PixelRatio;
  onPixelRatioChange: (ratio: PixelRatio) => void;
  /** The saved choice. If the banner format doesn't allow it, the format's own is used. */
  fileType: DownloadFileType;
  onFileTypeChange: (fileType: DownloadFileType) => void;
  /** Gives the 1× size for the pixel hints, and which ratios and file types are allowed. */
  bannerFormat: BannerFormat;
}) {
  const { open, setOpen, close, rootRef, toggleRef, onBlur } = useDisclosure();
  const panelId = useId();
  const hasBackgroundImage = backgroundFromSettings(banner.settings) !== undefined;
  const shownFileType = shownDownloadFileType(bannerFormat, fileType, hasBackgroundImage);
  const { name: fileTypeLabel, file: shownFile } = DOWNLOAD_FILE_TYPE_DETAILS[shownFileType];
  const shownPixelRatio = pixelRatioFor(bannerFormat, shownFile, pixelRatio);
  const busy = exporting !== null;
  const isDownloading = exporting === "download";
  const isCopying = exporting === "copy";
  return (
    <div ref={rootRef} onBlur={onBlur} className="relative shrink-0">
      <div className={controls.split} data-busy={busy} data-blocked={exportBlocked && !busy}>
        {/* Icon-only on phones. The aria-label names the file type (readme-screenshots waits for it). */}
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onDownload();
          }}
          disabled={exportBlocked}
          // aria-disabled instead of disabled while exporting, so the button keeps focus.
          aria-disabled={busy}
          aria-label={isDownloading ? "Exporting…" : `Download ${fileTypeLabel}`}
          aria-busy={isDownloading}
          className={controls.splitMain}
        >
          {isDownloading ? <Spinner /> : <Download className="h-4 w-4" />}
          {/* Both labels in one cell, so the button keeps one width while exporting. */}
          <span className="hidden justify-items-center sm:grid" aria-hidden>
            <span className={`col-start-1 row-start-1 ${isDownloading ? "invisible" : ""}`}>
              Download
            </span>
            <span className={`col-start-1 row-start-1 ${isDownloading ? "" : "invisible"}`}>
              Exporting…
            </span>
          </span>
        </button>
        <button
          type="button"
          ref={toggleRef}
          onClick={() => {
            if (!busy) setOpen((isOpen) => !isOpen);
          }}
          // aria-disabled instead of disabled, so the toggle keeps focus while the image is copied.
          aria-disabled={busy}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          aria-label={
            isCopying ? "Copying…" : `Export options: ${shownPixelRatio}×, ${fileTypeLabel}`
          }
          aria-busy={isCopying}
          className={controls.splitToggle}
        >
          {/* The panel closes when the image starts copying, so the toggle shows that it's copying. */}
          <DropdownChevron open={open} busy={isCopying} />
        </button>
      </div>
      {open && (
        // A disclosure, not a dialog, so it doesn't trap focus. The toggle's aria-expanded and
        // aria-controls point to it. Choices keep it open, and the actions close it.
        <div
          id={panelId}
          role="group"
          aria-label="Export options"
          className={`popover ${controls.panel}`}
        >
          <div className="space-y-4">
            {/* Resolution applies to Copy, Download and the image URL. Copy is always a PNG, and
                a transparent one when Transparent is picked. */}
            <TileGroup
              label="Resolution"
              columns={PIXEL_RATIOS.length}
              tileClassName={controls.panelTile}
              options={PIXEL_RATIOS.map((ratio) => ({
                value: ratio,
                label: `${ratio}×`,
                // Thin spaces keep the largest size on one line in the narrow tile.
                hint: `${bannerFormat.width * ratio}\u2009×\u2009${bannerFormat.height * ratio}`,
                // YouTube and Reddit are 1× only.
                disabled: !pixelRatiosOf(bannerFormat, shownFile).includes(ratio),
              }))}
              value={shownPixelRatio}
              onChange={onPixelRatioChange}
            >
              {(option) => <ChoiceTile {...option} />}
            </TileGroup>
            <TileGroup
              label="File type"
              columns={DOWNLOAD_FILE_TYPES.length}
              tileClassName={controls.panelTile}
              options={DOWNLOAD_FILE_TYPES.map((option) => ({
                value: option,
                label: DOWNLOAD_FILE_TYPE_DETAILS[option].label,
                hint: DOWNLOAD_FILE_TYPE_DETAILS[option].hint,
                disabled: !canDownloadAs(bannerFormat, option, hasBackgroundImage),
              }))}
              value={shownFileType}
              onChange={onFileTypeChange}
            >
              {(option) => <ChoiceTile {...option} />}
            </TileGroup>
          </div>
          <div className={controls.panelActions}>
            <PanelActionGroup title="Copy">
              <PanelAction
                Icon={Copy}
                disabled={exportBlocked}
                onClick={() => {
                  close();
                  onCopy();
                }}
              >
                Image
              </PanelAction>
            </PanelActionGroup>
            <EmbedLinks
              {...banner}
              fileType={shownFileType}
              pixelRatio={shownPixelRatio}
              disabled={exportBlocked}
              onCopy={onCopyEmbed}
            />
          </div>
        </div>
      )}
    </div>
  );
}
