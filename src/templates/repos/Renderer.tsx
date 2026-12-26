import { RepoCard } from "@/src/templates/repos/RepoCard";
import { ProfileLayout } from "@/src/banner/layout/ProfileLayout";
import { bannerUiChrome } from "@/src/theme/theme";
import type { RendererProps } from "@/src/templates/types";
import { reposShown } from "@/src/templates/repos/repoSelection";

/** Columns per repository count (1-6), so 4 repositories make a 2×2 grid rather than 3 + 1. */
const COLUMNS_BY_COUNT = [1, 2, 3, 2, 3, 3];

const REPO_GRID_GAP_PX = 10;
const REPO_CARD_COLUMN_PX = 250;

export function ReposBannerRenderer({ settings, data, uiTheme }: RendererProps<"repos">) {
  const chrome = bannerUiChrome(uiTheme);
  const { repoSource } = settings;
  const shown = reposShown(repoSource, settings.repoCount);
  const repos = data.repos?.slice(0, shown) ?? [];
  // With picked repos the layout follows how many there are. With pinned ones it follows the
  // Number of repos setting.
  const cols =
    COLUMNS_BY_COUNT[(repoSource === "selected" ? Math.max(1, repos.length) : shown) - 1];

  return (
    <ProfileLayout settings={settings} user={data.user} chrome={chrome}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, ${REPO_CARD_COLUMN_PX}px)`,
          gap: REPO_GRID_GAP_PX,
        }}
      >
        {repos.map((repo) => (
          <RepoCard
            key={repo.id}
            repo={repo}
            chrome={chrome}
            showDescription={settings.showDescription}
            showLanguage={settings.showLanguage}
            showStars={settings.showStars}
            showForks={settings.showForks}
            showRelease={settings.showRelease}
            showUpdated={settings.showUpdated}
          />
        ))}
      </div>
    </ProfileLayout>
  );
}
