"use client";

import { useCallback, useMemo, useState } from "react";
import { templateRegistry } from "@/src/templates/registry";
import type { SettingField, StudioSettings, TemplateId } from "@/src/templates/types";
import { ControlSidebar } from "@/src/studio/sidebar/ControlSidebar";
import { PreviewArtboard, type PlacementAdjust } from "@/src/studio/preview/PreviewArtboard";
import { previewContentState } from "@/src/studio/preview/previewContentState";
import { Toast, useToast } from "@/src/ui/overlays/Toast";
import { useBannerImage } from "@/src/studio/preview/useBannerImage";
import { logoPositionFromSettings } from "@/src/banner/overlays/logo";
import { creditFromSettings } from "@/src/banner/overlays/credit";
import {
  BANNER_CONTENT_ATTRIBUTE,
  BANNER_CREDIT_ATTRIBUTE,
  BANNER_LOGO_ATTRIBUTE,
} from "@/src/banner/layout/placement";
import type { Position } from "@/src/banner/layout/position";
import { useHoldDuringLoad } from "@/src/ui/useHoldDuringLoad";
import { useKeepWhile } from "@/src/ui/useKeepWhile";
import { backgroundFromSettings } from "@/src/banner/background";
import { contentPositionFromSettings } from "@/src/banner/layout/contentPosition";
import {
  FILE_TYPE_COOKIE,
  PIXEL_RATIO_COOKIE,
  PREVIEW_VIEW_COOKIE,
} from "@/src/settings/studioCookies";
import { TopBar } from "@/src/studio/TopBar";
import { ExportControls } from "@/src/studio/export/ExportControls";
import { useBannerExport } from "@/src/studio/export/useBannerExport";
import { UsernameDialog } from "@/src/studio/sources/UsernameDialog";
import { UsageDialog } from "@/src/studio/sources/UsageDialog";
import { FeedDialog } from "@/src/studio/sources/FeedDialog";
import { useFeed } from "@/src/studio/data/useFeed";
import { useTheme } from "@/src/theme/ThemeProvider";
import type { PixelRatio } from "@/src/images/fileTypes";
import { shownDownloadFileType, type DownloadFileType } from "@/src/banner/downloadFileTypes";
import { useCookieChoice } from "@/src/studio/useCookieChoice";
import type { LinkSettings, StartingSettings } from "@/src/settings/linkSettings";
import { BANNER_FORMATS, type BannerView } from "@/src/banner/formats";
import styles from "@/src/studio/studio.module.css";
import { useBannerSettings } from "@/src/studio/useBannerSettings";
import { useGithubBannerData } from "@/src/studio/data/useGithubBannerData";
import { useIcons } from "@/src/studio/data/useIcons";
import { drawnIcons } from "@/src/templates/drawnIcons";
import { useStudioSidebar } from "@/src/studio/sidebar/useStudioSidebar";
import { fieldValue } from "@/src/studio/fields/fieldValue";
import { namedCertifications } from "@/src/templates/certifications/certifications";
import { decodeAiUsage } from "@/src/templates/ai-usage/aiUsage";

/** True when a required setting has nothing to show, like a certification list without names. */
function isMissing(field: SettingField, settings: StudioSettings): boolean {
  if (field.type === "certificationList") {
    return namedCertifications(fieldValue(settings, field)).length === 0;
  }
  const value = fieldValue(settings, field);
  return typeof value === "string" && !value.trim();
}

export function StudioShell({
  templateId,
  initialSidebarCollapsed,
  initialPixelRatio,
  initialFileType,
  initialPreviewView,
  start,
  link,
  initialApiData,
}: {
  templateId: TemplateId;
  initialSidebarCollapsed: boolean;
  /** Download resolution from its cookie (3× when none is saved). */
  initialPixelRatio: PixelRatio;
  /** Download file type from its cookie (PNG when none is saved). */
  initialFileType: DownloadFileType;
  /** Which device crop the preview shows, from its cookie (phone when none is saved). */
  initialPreviewView: BannerView;
  /** The settings and username from their cookies, with the studio link applied. */
  start: StartingSettings;
  /** Settings from a studio link (`?username=…&gridColors=…`), applied over the saved ones. */
  link: LinkSettings | null;
  /** API data the server already loaded, keyed by URL. */
  initialApiData: Record<string, unknown>;
}) {
  const { theme: appTheme } = useTheme();
  const definition = templateRegistry[templateId];
  const needsUsername = definition.meta.needsUsername;
  const { settings, username, updateSettings, moveContent, missingSavedUsername } =
    useBannerSettings({
      templateId,
      start,
      link,
    });
  const github = useGithubBannerData({ templateId, settings, username, initialApiData });
  // The icon picker and the certification rows load their own icons.
  const icons = useIcons(drawnIcons(settings), initialApiData);
  const feed = useFeed("feed" in settings ? settings.feed : "", initialApiData);
  const problem = github.problem ?? icons.problem ?? feed.problem;
  const data = useMemo(
    () => ({ ...github.data, icons: icons.data, feed: feed.data }),
    [github.data, icons.data, feed.data],
  );
  const retry = () => {
    github.retry();
    icons.retry();
    feed.retry();
  };
  const sidebar = useStudioSidebar(initialSidebarCollapsed);
  const { toast, showError, showSuccess, dismissToast } = useToast();

  const [pixelRatio, changePixelRatio] = useCookieChoice(PIXEL_RATIO_COOKIE, initialPixelRatio);
  const [fileType, changeFileType] = useCookieChoice(FILE_TYPE_COOKIE, initialFileType);
  const [previewView, changePreviewView] = useCookieChoice(PREVIEW_VIEW_COOKIE, initialPreviewView);

  // A banner asks right away for what it waits for: a username when none is saved or linked, an
  // AI usage paste, or a feed. A template waits for one of them at most.
  const [openDialog, setOpenDialog] = useState<"username" | "usage" | "feed" | null>(() =>
    missingSavedUsername
      ? "username"
      : "usage" in settings && !settings.usage
        ? "usage"
        : "feed" in settings && !settings.feed
          ? "feed"
          : null,
  );
  const openUsernameDialog = useCallback(() => setOpenDialog("username"), []);
  const openUsageDialog = useCallback(() => setOpenDialog("usage"), []);
  const openFeedDialog = useCallback(() => setOpenDialog("feed"), []);
  const closeDialog = useCallback(() => setOpenDialog(null), []);
  function handleUsernameSubmit(newUsername: string) {
    updateSettings("username", newUsername);
    closeDialog();
  }
  function handleUsageSubmit(usage: string) {
    updateSettings("usage", usage);
    closeDialog();
    // A problem with an earlier paste no longer applies.
    dismissToast();
  }
  function handleFeedSubmit(link: string) {
    updateSettings("feed", link);
    closeDialog();
    // A problem with an earlier link no longer applies.
    dismissToast();
  }

  const { format } = settings;
  const fill = settings.contentSize === "fill";
  const disabledFields = new Set<string>();
  // Nothing to show: the photo failed to load, or the user has no public organizations.
  if (github.avatarFailed) disabledFields.add("showAvatar");
  if (github.noOrganizations) disabledFields.add("showOrganizations");
  // Fill covers the whole banner.
  if (fill) disabledFields.add("alignment");
  // No quote marks to color.
  if ("quoteMarks" in settings && settings.quoteMarks === "none") disabledFields.add("markColor");
  // No icons to color.
  if ("showIcons" in settings && !settings.showIcons) disabledFields.add("showIconColors");
  // No text to put the contributions behind.
  if ("gridText" in settings && !settings.gridText) disabledFields.add("showContributions");
  // The paste has no cost (`ccusage --no-cost`) or no agents (without `--by-agent`).
  if ("usage" in settings) {
    const usage = decodeAiUsage(settings.usage);
    if (usage?.cost == null) disabledFields.add("showCost");
    if (!usage?.agents.length) disabledFields.add("showAgents");
  }

  // The first missing setting the banner needs. The username comes first because nothing loads
  // without it. Then come required fields such as the quote.
  const missingSetting =
    needsUsername && !username.trim()
      ? "username"
      : definition.schema.find((field) => field.required && isMissing(field, settings))?.key;
  const previewState = previewContentState({
    missingSetting,
    hasProblem: problem !== null,
    dataReady: github.dataReady && icons.ready && feed.ready,
  });

  const background = backgroundFromSettings(settings);
  const backgroundImage = useBannerImage(settings.backgroundImage, "background", showError);
  /** Only a chosen background that shows in the preview can be moved and zoomed. */
  const adjustableBackground = backgroundImage.usableSrc ? background : undefined;
  const logoImage = useBannerImage(settings.logoImage, "logo", showError);
  const photoImage = useBannerImage(
    "photoImage" in settings ? settings.photoImage : undefined,
    "photo",
    showError,
  );

  const backgroundFields = useMemo(
    () => ({
      backgroundImage: backgroundImage.usableSrc,
      backgroundPosition: settings.backgroundPosition,
      backgroundZoom: settings.backgroundZoom,
      backgroundOpacity: settings.backgroundOpacity,
    }),
    [
      backgroundImage.usableSrc,
      settings.backgroundPosition,
      settings.backgroundZoom,
      settings.backgroundOpacity,
    ],
  );
  // Keep the old background until the new one has loaded, so the banner is never left without
  // one.
  const shownBackground = useKeepWhile(backgroundFields, backgroundImage.status === "loading");
  const previewSettings = useMemo(
    () => ({
      ...settings,
      ...shownBackground,
      logoImage: logoImage.usableSrc,
      ...("photoImage" in settings && { photoImage: photoImage.usableSrc }),
    }),
    [settings, shownBackground, logoImage.usableSrc, photoImage.usableSrc],
  );
  // What the preview and the Download button show. They always change together. A fast load
  // keeps the previous preview instead of flashing the loading screen (see useHoldDuringLoad).
  const livePreview = useMemo(
    () => ({
      previewState,
      problem,
      bannerState: previewSettings,
      data,
    }),
    [previewState, problem, previewSettings, data],
  );
  // Only hold a finished preview. An empty or error state goes straight to loading.
  const shownPreview = useHoldDuringLoad(
    livePreview,
    previewState === "loading",
    (preview) => preview.previewState === "ready",
  );
  // Download and Copy don't explain why they're off. The preview shows the empty, loading or
  // problem state, and a broken image gets a toast. They're also off while the preview shows an
  // older version, so a download always matches what's on screen. That covers a held preview, the
  // previous year's grid, the old background and a logo or photo that's still loading.
  const exportBlocked =
    shownPreview.previewState !== "ready" ||
    backgroundImage.status === "failed" ||
    logoImage.status === "failed" ||
    photoImage.status === "failed" ||
    shownPreview !== livePreview ||
    github.contributionsStale ||
    icons.stale ||
    shownBackground !== backgroundFields ||
    logoImage.status === "loading" ||
    photoImage.status === "loading";

  const shownFileType = shownDownloadFileType(
    BANNER_FORMATS[format],
    fileType,
    backgroundFromSettings(settings) !== undefined,
  );
  const bannerExport = useBannerExport({
    request: { templateId, format, settings, pixelRatio, uiTheme: appTheme },
    fileType: shownFileType,
    showError,
    showSuccess,
    dismissToast,
  });

  const credit = creditFromSettings(settings);
  const placements: PlacementAdjust[] = [
    ...(fill
      ? []
      : [
          {
            target: BANNER_CONTENT_ATTRIBUTE,
            name: "content",
            position: contentPositionFromSettings(settings),
            onMove: moveContent,
          },
        ]),
    ...(logoImage.usableSrc
      ? [
          {
            target: BANNER_LOGO_ATTRIBUTE,
            name: "logo",
            position: logoPositionFromSettings(settings),
            onMove: (position: Position) => updateSettings("logoPosition", position),
          },
        ]
      : []),
    ...(credit
      ? [
          {
            target: BANNER_CREDIT_ATTRIBUTE,
            name: "credit",
            position: credit.position,
            onMove: (position: Position) => updateSettings("creditPosition", position),
          },
        ]
      : []),
  ];

  return (
    <div className={styles.shell}>
      <UsernameDialog
        open={openDialog === "username"}
        currentUsername={username}
        onSubmit={handleUsernameSubmit}
        onCancel={closeDialog}
      />
      <UsageDialog
        open={openDialog === "usage"}
        onSubmit={handleUsageSubmit}
        onCancel={closeDialog}
        onError={showError}
      />
      <FeedDialog
        open={openDialog === "feed"}
        currentFeed={"feed" in settings ? settings.feed : ""}
        onSubmit={handleFeedSubmit}
        onCancel={closeDialog}
        onError={showError}
      />
      {/* After the dialogs, so a toast shows above them. */}
      <Toast toast={toast} onDismiss={dismissToast} className={styles.toast} />

      {/* Unreachable while a dialog is open. */}
      <header className={styles.topbar} inert={openDialog !== null}>
        <TopBar
          templateId={templateId}
          sidebarExpanded={sidebar.sidebarExpanded}
          onToggleSidebar={sidebar.toggleSidebar}
        >
          <ExportControls
            onDownload={bannerExport.download}
            onCopy={bannerExport.copy}
            onCopyEmbed={bannerExport.copyEmbed}
            banner={{ templateId, settings, uiTheme: appTheme }}
            exporting={bannerExport.exporting}
            exportBlocked={exportBlocked}
            pixelRatio={pixelRatio}
            onPixelRatioChange={changePixelRatio}
            fileType={fileType}
            onFileTypeChange={changeFileType}
            bannerFormat={BANNER_FORMATS[format]}
          />
        </TopBar>
      </header>
      <div
        className={styles.content}
        data-sidebar-collapsed={sidebar.sidebarCollapsed}
        data-sidebar-open={sidebar.drawerOpen}
        data-sidebar-animating={sidebar.sidebarAnimating}
        inert={openDialog !== null}
      >
        <aside id="studio-sidebar" className={styles.sidebar} aria-label="Banner settings">
          <div className={styles.sidebarInner}>
            <ControlSidebar
              profile={
                needsUsername ? { username, onChangeUsername: openUsernameDialog } : undefined
              }
              schema={definition.schema}
              settings={settings}
              accountCreatedYear={github.accountCreatedYear}
              onChange={updateSettings}
              repoCatalog={github.repoCatalog}
              disabledFields={disabledFields}
              adjustableBackground={adjustableBackground}
              onError={showError}
              onErrorResolved={dismissToast}
              onOpenUsage={openUsageDialog}
              onOpenFeed={openFeedDialog}
            />
          </div>
        </aside>
        <button
          type="button"
          className={styles.backdrop}
          onClick={sidebar.closeDrawer}
          aria-label="Close settings"
          tabIndex={-1}
        />
        {/* Covered by the phone drawer. */}
        <main className={styles.preview} inert={sidebar.isPhone && sidebar.drawerOpen}>
          <PreviewArtboard
            templateId={templateId}
            format={format}
            view={previewView}
            onViewChange={changePreviewView}
            settings={shownPreview.bannerState}
            data={shownPreview.data}
            previewState={shownPreview.previewState}
            problem={shownPreview.problem}
            missingSetting={missingSetting}
            exporting={bannerExport.exporting !== null}
            transparent={shownFileType === "transparent"}
            onRetry={retry}
            onChangeUsername={openUsernameDialog}
            onEditSetting={(key) =>
              key === "usage"
                ? openUsageDialog()
                : key === "feed"
                  ? openFeedDialog()
                  : sidebar.focusSetting(key)
            }
            backgroundAdjust={
              adjustableBackground
                ? {
                    position: adjustableBackground.position,
                    zoom: adjustableBackground.zoom,
                    onMove: (position: Position) => updateSettings("backgroundPosition", position),
                  }
                : undefined
            }
            placements={placements}
          />
        </main>
      </div>
    </div>
  );
}
