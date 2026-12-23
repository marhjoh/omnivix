import { useMemo } from "react";
import { preload } from "react-dom";
import type { Contributions, GithubUser, Organization, RepoLists, Repo } from "@/src/github/types";
import { limitResetAt } from "@/src/api/apiError";
import { limitMessage, REQUEST_LIMIT_MESSAGE } from "@/src/api/limitMessages";
import { reposForBanner } from "@/src/templates/repos/repoSelection";
import { yearOf } from "@/src/templates/githubSettings";
import { githubDataUrls } from "@/src/studio/data/githubUrls";
import { fetchProblem, noReposProblem } from "@/src/studio/preview/previewProblems";
import type { PreviewProblem } from "@/src/studio/preview/types";
import { useImageStatus } from "@/src/studio/fields/useImageStatus";
import { initialData, useApiQuery } from "@/src/studio/data/useApiQuery";
import { templateRegistry } from "@/src/templates/registry";
import type { BannerSettings, RenderData, TemplateId } from "@/src/templates/types";

const NO_REPOS: Repo[] = [];

/**
 * Loads the GitHub data the banner draws. Also returns what the preview and the repository picker
 * need: whether it's ready, and the problem if it can't load.
 */
export function useGithubBannerData({
  templateId,
  settings,
  username,
  initialApiData,
}: {
  templateId: TemplateId;
  settings: BannerSettings;
  username: string;
  initialApiData: Record<string, unknown>;
}) {
  const { needsUsername, githubData } = templateRegistry[templateId].meta;

  // Only the repos banner picks repositories.
  const repoSource = "repoSource" in settings ? settings.repoSource : undefined;
  const selectedRepos = "selectedRepos" in settings ? settings.selectedRepos : "";
  // One request returns both repository lists. Picking repositories or switching between pinned
  // and selected needs nothing more from GitHub.
  const urls = githubDataUrls({ githubData, username, year: yearOf(settings) });

  const initialUser = initialData<GithubUser>(initialApiData, urls.user);
  const userFetch = useApiQuery<GithubUser>(urls.user, { initial: initialUser });
  const contributionsFetch = useApiQuery<Contributions>(urls.contributions, {
    // Another year keeps the current grid until it arrives, instead of flashing "Loading".
    keepKey: username,
    initial: initialData<Contributions>(initialApiData, urls.contributions),
  });
  const repoListsFetch = useApiQuery<RepoLists>(urls.repos, {
    initial: initialData<RepoLists>(initialApiData, urls.repos),
  });
  const repoLists = repoListsFetch.error ? undefined : repoListsFetch.data;
  const organizationsFetch = useApiQuery<Organization[]>(urls.organizations, {
    initial: initialData<Organization[]>(initialApiData, urls.organizations),
  });
  const organizations = organizationsFetch.error ? undefined : organizationsFetch.data;

  const user = userFetch.error ? undefined : userFetch.data;
  const repos = useMemo(
    () => (repoLists ? reposForBanner(repoLists, repoSource, selectedRepos) : undefined),
    [repoLists, repoSource, selectedRepos],
  );
  const contributions = contributionsFetch.data;
  const data = useMemo<RenderData>(
    () => ({ user, contributions, repos, organizations }),
    [user, contributions, repos, organizations],
  );

  // The GitHub, repos, stats and terminal banners show the avatar. When the photo is on, wait for it too, so
  // a slow connection doesn't show the banner with an empty spot. It's preloaded even when off, so
  // turning it on doesn't flash the loading state. The photo from the server render counts as
  // loaded, like the rest of the first paint, because this page preloads it.
  const avatarUrl = githubData.includes("user") ? data.user?.avatarUrl : undefined;
  const serverAvatarUrl = initialUser?.avatarUrl;
  if (serverAvatarUrl) preload(serverAvatarUrl, { as: "image" });
  const avatarStatus = useImageStatus(avatarUrl, {
    assumeLoaded: avatarUrl !== undefined && avatarUrl === serverAvatarUrl,
  });
  const avatarReady =
    ("showAvatar" in settings && !settings.showAvatar) || avatarStatus !== "loading";
  const avatarFailed = avatarStatus === "failed";
  // A photo that failed to load is left out, so the banner never shows a broken-image icon.
  const renderData = useMemo<RenderData>(
    () => (avatarFailed && data.user ? { ...data, user: { ...data.user, avatarUrl: "" } } : data),
    [avatarFailed, data],
  );

  const dataReady =
    !needsUsername ||
    !username ||
    (githubData.every((kind) => data[kind] !== undefined) &&
      (!githubData.includes("user") || avatarReady));

  // Find the first failed fetch among the data the banner draws. The contribution banner's user
  // fetch only feeds the sidebar's year list, so it doesn't count. A failed refetch of the same
  // year keeps showing its grid.
  const fetches = {
    user: userFetch,
    contributions: contributions && !contributionsFetch.stale ? null : contributionsFetch,
    repos: repoListsFetch,
    organizations: organizationsFetch,
  };
  const failedFetch = githubData.map((kind) => fetches[kind]).find((fetch) => fetch?.error);
  // A repos banner with no repositories is treated like a failed fetch. The preview says why
  // instead of drawing an empty banner, and export is blocked.
  const noRepos = dataReady && data.repos?.length === 0;
  const failedError = failedFetch?.error ?? null;
  const failedLimit = failedFetch?.limit ?? null;
  const failedNotFound = failedFetch?.notFound ?? false;
  const problem = useMemo<PreviewProblem | null>(() => {
    if (failedError) {
      return fetchProblem({
        error: failedError,
        limit: failedLimit,
        notFound: failedNotFound,
        username,
      });
    }
    if (repoSource && noRepos) return noReposProblem(repoSource, selectedRepos);
    return null;
  }, [failedError, failedLimit, failedNotFound, username, noRepos, repoSource, selectedRepos]);

  // Only refetch what failed.
  function retry() {
    for (const query of [userFetch, contributionsFetch, repoListsFetch, organizationsFetch]) {
      if (query.error) void query.refetch();
    }
  }

  const repoLimit = repoListsFetch.limit;
  return {
    data: renderData,
    dataReady,
    problem,
    retry,
    /** Another year's grid is showing while this year's loads. */
    contributionsStale: contributionsFetch.stale,
    avatarFailed,
    /** The user is a public member of no organizations. */
    noOrganizations: organizations?.length === 0,
    accountCreatedYear: user?.createdAt ? new Date(user.createdAt).getUTCFullYear() : null,
    repoCatalog: {
      repos: repoLists?.owned ?? NO_REPOS,
      // A refetch keeps showing the current list, so this is only true when there's no list.
      loading: repoListsFetch.loading && !repoListsFetch.data,
      error: repoLimit ? limitMessage(repoLimit, REQUEST_LIMIT_MESSAGE) : repoListsFetch.error,
      retryAt: limitResetAt(repoLimit),
      retry: () => void repoListsFetch.refetch(),
    },
  };
}
