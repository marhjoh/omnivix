import { Clock, Tag } from "lucide-react";
import type { Repo } from "@/src/github/types";
import { cardStyle } from "@/src/banner/cards/cardStyle";
import { FORK_COLOR, ICON_COLORS, STAR_COLOR } from "@/src/banner/cards/iconColor";
import { LanguageDot } from "@/src/banner/cards/LanguageDot";
import { ELLIPSIS, lineClamp } from "@/src/banner/lineClamp";
import { formatMonth } from "@/src/lib/dates";
import type { BannerUiChrome } from "@/src/theme/theme";

interface RepoCardProps {
  repo: Repo;
  showDescription: boolean;
  showLanguage: boolean;
  showStars: boolean;
  showForks: boolean;
  showRelease: boolean;
  showUpdated: boolean;
  chrome: BannerUiChrome;
}

export function RepoCard({
  repo,
  showDescription,
  showLanguage,
  showStars,
  showForks,
  showRelease,
  showUpdated,
  chrome,
}: RepoCardProps) {
  const language = showLanguage && repo.language;
  const release = showRelease && repo.release;
  const updated = showUpdated && repo.updatedAt;
  const hasFooter = Boolean(language || showStars || showForks || release || updated);
  const pill = { padding: "2px 7px", borderRadius: 999, background: chrome.pillBg };
  const iconPill = {
    ...pill,
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    minWidth: 0,
    whiteSpace: "nowrap",
  };

  return (
    <article
      style={{
        ...cardStyle(chrome),
        padding: "10px 14px",
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Not a heading: the preview is one image to screen readers. */}
      <p
        style={{
          fontSize: 15,
          margin: 0,
          marginBottom: showDescription || hasFooter ? 4 : 0,
          fontWeight: 600,
          lineHeight: 1.2,
          letterSpacing: "-0.02em",
          ...ELLIPSIS,
        }}
      >
        {repo.name}
      </p>

      {showDescription && (
        <p
          style={{
            fontSize: 11,
            color: chrome.cardTextMuted,
            margin: 0,
            ...lineClamp(1),
            lineHeight: 1.28,
            wordBreak: "break-word",
          }}
        >
          {repo.description ?? "No description"}
        </p>
      )}

      {hasFooter && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            fontSize: 11,
            color: chrome.cardTextMuted,
            marginTop: showDescription ? 6 : 4,
            alignItems: "center",
            lineHeight: 1.35,
          }}
        >
          {language && (
            <span
              style={{
                ...pill,
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              {repo.languageColor && <LanguageDot color={repo.languageColor} />}
              {language}
            </span>
          )}
          {showStars && (
            <span style={{ ...pill, whiteSpace: "nowrap" }}>
              <span style={{ color: STAR_COLOR }}>★</span> {repo.stargazers}
            </span>
          )}
          {showForks && (
            <span style={{ ...pill, whiteSpace: "nowrap" }}>
              <span style={{ color: FORK_COLOR }}>⑂</span> {repo.forks}
            </span>
          )}
          {release && (
            <span style={iconPill}>
              <Tag size={10} strokeWidth={2.25} aria-hidden color={ICON_COLORS.green} />
              <span style={ELLIPSIS}>{release}</span>
            </span>
          )}
          {updated && (
            <span style={iconPill}>
              <Clock size={10} strokeWidth={2.25} aria-hidden color={ICON_COLORS.blue} />
              {formatMonth(updated)}
            </span>
          )}
        </div>
      )}
    </article>
  );
}
