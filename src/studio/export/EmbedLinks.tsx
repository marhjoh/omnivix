import { Code, FileText, Link, Share2, type LucideIcon } from "lucide-react";
import type { PixelRatio } from "@/src/images/fileTypes";
import type { DownloadFileType } from "@/src/banner/downloadFileTypes";
import { bannerImageUrl, linkQuery, studioUrl } from "@/src/settings/links";
import { PanelAction, PanelActionGroup } from "@/src/studio/export/PanelAction";
import { templateRegistry } from "@/src/templates/registry";
import type { BannerSettings, TemplateId } from "@/src/templates/types";
import { usernameOf } from "@/src/templates/githubSettings";
import type { Theme } from "@/src/theme/theme";

const escapeAttribute = (url: string) => url.replaceAll("&", "&amp;");

const SNIPPETS: ReadonlyArray<{
  name: string;
  Icon: LucideIcon;
  write: (image: string, studio: string, alt: string) => string;
}> = [
  { name: "Image URL", Icon: Link, write: (image) => image },
  {
    name: "Markdown",
    Icon: FileText,
    write: (image, studio, alt) => `[![${alt}](${image})](${studio})`,
  },
  {
    name: "HTML",
    Icon: Code,
    write: (image, studio, alt) =>
      `<a href="${escapeAttribute(studio)}"><img src="${escapeAttribute(image)}" alt="${alt}"></a>`,
  },
];

/**
 * The export panel's Embed and Share groups. Embed copies the banner's image URL, which follows the
 * panel's resolution and file type. Its Markdown and HTML link the image to the studio, so a click
 * opens the banner there. Share copies that studio link.
 */
export function EmbedLinks({
  templateId,
  settings,
  uiTheme,
  fileType,
  pixelRatio,
  disabled,
  onCopy,
}: {
  templateId: TemplateId;
  settings: BannerSettings;
  uiTheme: Theme;
  fileType: DownloadFileType;
  pixelRatio: PixelRatio;
  /** Disabled like the Image button while there's nothing to export. */
  disabled: boolean;
  /** `name` goes in the confirmation, e.g. "Markdown copied." */
  onCopy: (text: string, name: string) => void;
}) {
  const query = linkQuery(templateId, settings);
  const { title, needsUsername } = templateRegistry[templateId].meta;
  const alt = needsUsername ? `${title} by @${usernameOf(settings)}` : title;
  const linkDisabled = disabled || query === null;

  // Built on click, because the origin is only known in the browser.
  const imageUrl = (query: URLSearchParams) =>
    bannerImageUrl(window.location.origin, templateId, query, { fileType, pixelRatio, uiTheme });
  const studioLink = (query: URLSearchParams) =>
    studioUrl(window.location.origin, templateId, query);

  return (
    <>
      <PanelActionGroup title="Embed">
        {query === null && (
          <p className="px-2 pb-1 text-xs text-muted">
            Uploaded images can&apos;t go in a link. Use a built-in background or an image link.
          </p>
        )}
        {SNIPPETS.map(({ name, Icon, write }) => (
          <PanelAction
            key={name}
            Icon={Icon}
            disabled={linkDisabled}
            onClick={() => {
              if (query) onCopy(write(imageUrl(query), studioLink(query), alt), name);
            }}
          >
            {name}
          </PanelAction>
        ))}
      </PanelActionGroup>
      <PanelActionGroup title="Share">
        <PanelAction
          Icon={Share2}
          disabled={linkDisabled}
          onClick={() => {
            if (query) onCopy(studioLink(query), "Studio link");
          }}
        >
          Studio link
        </PanelAction>
      </PanelActionGroup>
    </>
  );
}
