import { useCallback, useEffect, useMemo, useState } from "react";
import { alignmentAt } from "@/src/banner/layout/contentPosition";
import type { Position } from "@/src/banner/layout/position";
import { fitsInCookie, readCookieClient, setCookieClient } from "@/src/lib/cookies";
import { usernameOf } from "@/src/templates/githubSettings";
import { formatOfPlatform } from "@/src/banner/formats";
import {
  type LinkSettings,
  type StartingSettings,
  startingSettings,
} from "@/src/settings/linkSettings";
import {
  IMAGE_SETTINGS,
  removeImage,
  removeImageSettings,
  removeUnsavableImages,
} from "@/src/settings/savedSettings";
import { settingsCookie, USERNAME_COOKIE } from "@/src/settings/studioCookies";
import { templateRegistry } from "@/src/templates/registry";
import type { StudioSettings, TemplateId } from "@/src/templates/types";

/** The part of the settings that's saved per template, as JSON. */
function storedSettingsJson(settings: StudioSettings, needsUsername: boolean): string {
  const clone: Record<string, unknown> = { ...settings };
  // The username is saved once for all templates.
  if (needsUsername) delete clone.username;
  // Keep presets and https links with their settings. Uploads are too large for a cookie.
  removeUnsavableImages(clone);
  const json = JSON.stringify(clone);
  if (fitsInCookie(json)) return json;
  // If a very long link doesn't fit, drop it instead of losing every setting.
  for (const key of Object.keys(IMAGE_SETTINGS)) removeImage(clone, key);
  return JSON.stringify(clone);
}

/**
 * The banner's settings. They start from the template defaults with the saved settings and the
 * link applied, and changes are saved to cookies.
 */
export function useBannerSettings({
  templateId,
  start: serverStart,
  link,
}: {
  templateId: TemplateId;
  /** The settings the server rendered with. */
  start: StartingSettings;
  link: LinkSettings | null;
}) {
  const needsUsername = templateRegistry[templateId].meta.needsUsername;

  // Settings live in cookies so the server can render them and nothing changes after load. The
  // browser still reads the cookies again. On Back, Forward or a link, Next.js may reuse the page
  // from an earlier visit, and its props then hold older settings.
  const [start] = useState(() =>
    typeof document === "undefined"
      ? serverStart
      : startingSettings(templateId, readCookieClient, link),
  );
  const [settings, setState] = useState<StudioSettings>(start.settings);
  // Apply the link once, then remove it from the address bar. Otherwise a reload would apply it
  // again over the user's later changes.
  useEffect(() => {
    if (link) window.history.replaceState(null, "", window.location.pathname);
  }, [link]);

  const updateSettings = useCallback((key: string, value: unknown) => {
    setState((prev) => {
      // A platform comes with its format.
      const format = key === "platform" ? (formatOfPlatform(value) ?? prev.format) : prev.format;
      const next: Record<string, unknown> = { ...prev, format, [key]: value };
      // A new image drops the old one's settings, such as a background's position.
      removeImageSettings(next, key);
      // Picking an alignment puts the content at that spot, centered vertically.
      if (key === "alignment") delete next.contentPosition;
      // The sidebar's controls only offer values their setting takes.
      return next as StudioSettings;
    });
  }, []);

  // Dropping the content on the left, center or right line also sets the alignment.
  const moveContent = useCallback((position: Position) => {
    setState((prev) => ({
      ...prev,
      contentPosition: position,
      alignment: alignmentAt(position.x) ?? prev.alignment,
    }));
  }, []);

  const username = usernameOf(settings);

  // Write the cookie only when the saved part changes, not on every background drag.
  const storedJson = useMemo(
    () => storedSettingsJson(settings, needsUsername),
    [settings, needsUsername],
  );
  useEffect(() => {
    setCookieClient(settingsCookie(templateId).name, storedJson);
  }, [templateId, storedJson]);
  useEffect(() => {
    if (needsUsername && username) setCookieClient(USERNAME_COOKIE.name, username);
  }, [needsUsername, username]);

  return {
    settings,
    username,
    updateSettings,
    moveContent,
    /** No username was saved or linked, so the studio asks for one. */
    missingSavedUsername: needsUsername && !start.username,
  };
}
