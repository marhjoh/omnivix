import "server-only";
import { Effect } from "effect";
import {
  getContributions,
  getOrganizations,
  getRepoLists,
  getUserSummary,
} from "@/src/github/client";
import { techIcons } from "@/src/icons/simpleIcons";
import { parseIconSelection } from "@/src/icons/iconSelection";
import { drawnIcons } from "@/src/templates/drawnIcons";
import { getFeed } from "@/src/feeds/client";
import { usernameOf } from "@/src/templates/githubSettings";
import { reposForBanner } from "@/src/templates/repos/repoSelection";
import { yearOf } from "@/src/templates/githubSettings";
import { templateRegistry } from "@/src/templates/registry";
import type { BannerSettings, TemplateId } from "@/src/templates/types";

/**
 * Loads the data the render page draws, only what this banner needs: GitHub data, the Simple Icons
 * of the tech stack, intro and certifications banners, and the latest posts banner's feed. The export has already checked the
 * settings, so the username and year are valid.
 */
export function loadRenderData(templateId: TemplateId, settings: BannerSettings) {
  const username = usernameOf(settings);
  const needs = new Set(templateRegistry[templateId].meta.githubData);
  const none = Effect.succeed(undefined);
  return Effect.all(
    {
      user: needs.has("user") ? getUserSummary(username) : none,
      contributions: needs.has("contributions")
        ? getContributions(username, yearOf(settings))
        : none,
      repos: needs.has("repos")
        ? getRepoLists(username).pipe(
            Effect.map((lists) =>
              reposForBanner(
                lists,
                "repoSource" in settings ? settings.repoSource : undefined,
                "selectedRepos" in settings ? settings.selectedRepos : "",
              ),
            ),
          )
        : none,
      organizations: needs.has("organizations") ? getOrganizations(username) : none,
      icons: Effect.succeed(techIcons(parseIconSelection(drawnIcons(settings)))),
      feed: "feed" in settings ? getFeed(settings.feed) : none,
    },
    { concurrency: "unbounded" },
  );
}
