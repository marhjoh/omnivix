import {
  ContributionGrid,
  contributionGridStyle,
} from "@/src/banner/contribution-grid/ContributionGrid";
import { ProfileLayout } from "@/src/banner/layout/ProfileLayout";
import { bannerUiChrome } from "@/src/theme/theme";
import type { RendererProps } from "@/src/templates/types";

/** Cell size before FitContent scales the content. */
const GRID = { cell: 10, gap: 2 };

export function GithubBannerRenderer({ settings, data, uiTheme }: RendererProps<"github">) {
  const chrome = bannerUiChrome(uiTheme);

  return (
    <ProfileLayout settings={settings} user={data.user} chrome={chrome}>
      <div
        style={{
          borderRadius: 12,
          padding: "12px 14px",
          background: chrome.gridOverlayBg,
          border: `1px solid ${chrome.gridOverlayBorder}`,
          boxSizing: "border-box",
        }}
      >
        {data.contributions ? (
          <ContributionGrid
            contributions={data.contributions}
            {...contributionGridStyle(settings, uiTheme)}
            cellSize={GRID.cell}
            gap={GRID.gap}
            showMonthLabels={settings.showMonthLabels}
            showDayLabels={settings.showDayLabels}
            showTotal={settings.showContributionCount}
          />
        ) : null}
      </div>
    </ProfileLayout>
  );
}
