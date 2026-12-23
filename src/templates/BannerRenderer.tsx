"use client";

import type { ComponentType } from "react";
import type { Theme } from "@/src/theme/theme";
import { useTheme } from "@/src/theme/ThemeProvider";
import { Frame } from "@/src/banner/Frame";
import { backgroundFromSettings } from "@/src/banner/background";
import { logoFromSettings } from "@/src/banner/overlays/logo";
import { creditFromSettings } from "@/src/banner/overlays/credit";
import { ContributionBannerRenderer } from "@/src/templates/contribution/Renderer";
import { GithubBannerRenderer } from "@/src/templates/github/Renderer";
import { ReposBannerRenderer } from "@/src/templates/repos/Renderer";
import { StatsBannerRenderer } from "@/src/templates/stats/Renderer";
import { TechStackBannerRenderer } from "@/src/templates/tech-stack/Renderer";
import { IntroBannerRenderer } from "@/src/templates/intro/Renderer";
import { TerminalBannerRenderer } from "@/src/templates/terminal/Renderer";
import { AiUsageBannerRenderer } from "@/src/templates/ai-usage/Renderer";
import { CertificationsBannerRenderer } from "@/src/templates/certifications/Renderer";
import { LatestPostsBannerRenderer } from "@/src/templates/latest-posts/Renderer";
import { QuoteBannerRenderer } from "@/src/templates/quote/Renderer";
import type { RenderData, RendererProps, TemplateId } from "@/src/templates/types";
import type { TemplateSettings } from "@/src/templates/schemas";

const RENDERERS: { [K in TemplateId]: ComponentType<RendererProps<K>> } = {
  github: GithubBannerRenderer,
  repos: ReposBannerRenderer,
  stats: StatsBannerRenderer,
  "tech-stack": TechStackBannerRenderer,
  intro: IntroBannerRenderer,
  terminal: TerminalBannerRenderer,
  "ai-usage": AiUsageBannerRenderer,
  certifications: CertificationsBannerRenderer,
  "latest-posts": LatestPostsBannerRenderer,
  contribution: ContributionBannerRenderer,
  quote: QuoteBannerRenderer,
};

export function BannerRenderer<K extends TemplateId>({
  templateId,
  settings,
  data,
  uiTheme,
  transparent = false,
}: {
  templateId: K;
  settings: TemplateSettings[K];
  data: RenderData;
  /** Overrides the app's theme. The export's render page sets it. */
  uiTheme?: Theme;
  /** Leaves out the theme's background color. */
  transparent?: boolean;
}) {
  const { theme } = useTheme();
  const shownTheme = uiTheme ?? theme;
  const Renderer: ComponentType<RendererProps<K>> = RENDERERS[templateId];
  return (
    <Frame
      uiTheme={shownTheme}
      transparent={transparent}
      background={backgroundFromSettings(settings)}
      logo={logoFromSettings(settings)}
      credit={creditFromSettings(settings)}
    >
      <Renderer settings={settings} data={data} uiTheme={shownTheme} />
    </Frame>
  );
}
