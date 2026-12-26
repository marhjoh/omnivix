import "server-only";
import { Cache, Duration, Effect, Exit, Schema } from "effect";
import type {
  ContributionDay,
  Contributions,
  GithubUser,
  Organization,
  RepoLists,
  Repo,
} from "@/src/github/types";
import { contributionRange } from "@/src/github/contributionRange";
import { contributionsTtlMs, TTL_SHORT } from "@/src/github/cacheTimes";
import type { GithubError } from "@/src/github/errors";
import { githubQuery, githubRest, QUOTA_FIELDS } from "@/src/github/api";

/** Each cache keeps at most this many entries and drops the oldest first. */
const CACHE_CAPACITY = 500;

/**
 * GitHub lists at most 100 repositories per page. Ten pages cap the picker at the 1,000 most
 * recently updated.
 */
const REPO_PAGE_SIZE = 100;
const MAX_REPO_PAGES = 10;

/**
 * A cache for one kind of GitHub data. Concurrent requests for a key share one GitHub call.
 * Failures aren't kept, so the next request asks again.
 */
function githubCache<A>(
  lookup: (key: string) => Effect.Effect<A, GithubError>,
  ttlMs: (key: string) => number,
) {
  return Effect.runSync(
    Cache.makeWith(lookup, {
      capacity: CACHE_CAPACITY,
      timeToLive: (exit, key) =>
        Exit.isSuccess(exit) ? Duration.millis(ttlMs(key)) : Duration.zero,
    }),
  );
}

/** GitHub logins are case-insensitive, so cache keys are too. */
function userKey(username: string) {
  return username.toLowerCase();
}

const TotalCount = Schema.Struct({ totalCount: Schema.Number });

const UserSummary = Schema.Struct({
  user: Schema.Struct({
    login: Schema.String,
    name: Schema.NullOr(Schema.String),
    avatarUrl: Schema.String,
    createdAt: Schema.String,
    repositories: TotalCount,
    followers: TotalCount,
    pullRequests: TotalCount,
  }),
});

/** GraphQL's `following` only counts users. REST's also counts organizations, like the profile. */
const RestUser = Schema.Struct({ following: Schema.Number });

const users = githubCache(
  (login) =>
    Effect.all(
      [
        githubQuery(
          `
            query UserSummary($username: String!) {
              ${QUOTA_FIELDS}
              user(login: $username) {
                login
                name
                avatarUrl
                createdAt
                repositories(ownerAffiliations: OWNER, privacy: PUBLIC) { totalCount }
                followers { totalCount }
                pullRequests { totalCount }
              }
            }
          `,
          { username: login },
          UserSummary,
        ),
        githubRest(`/users/${encodeURIComponent(login)}`, RestUser),
      ],
      { concurrency: "unbounded" },
    ).pipe(
      Effect.map(([{ user }, { following }]): GithubUser => ({
        login: user.login,
        name: user.name,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
        publicRepos: user.repositories.totalCount,
        followers: user.followers.totalCount,
        following,
        pullRequests: user.pullRequests.totalCount,
      })),
    ),
  () => TTL_SHORT,
);

export function getUserSummary(username: string): Effect.Effect<GithubUser, GithubError> {
  return Cache.get(users, userKey(username));
}

const LEVELS: Record<string, ContributionDay["level"]> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

const ContributionCalendar = Schema.Struct({
  user: Schema.Struct({
    contributionsCollection: Schema.Struct({
      contributionCalendar: Schema.Struct({
        totalContributions: Schema.Number,
        months: Schema.Array(Schema.Struct({ firstDay: Schema.String, name: Schema.String })),
        weeks: Schema.Array(
          Schema.Struct({
            firstDay: Schema.String,
            contributionDays: Schema.Array(
              Schema.Struct({
                date: Schema.String,
                contributionCount: Schema.Number,
                contributionLevel: Schema.String,
                weekday: Schema.Literals([0, 1, 2, 3, 4, 5, 6]),
              }),
            ),
          }),
        ),
      }),
    }),
  }),
});

/**
 * Keys are `login year from to`. `LATEST_YEAR` covers a different range each day, and with the
 * range in the key it gets a new key every day. A lookup always asks for exactly the range its key
 * names.
 */
const contributions = githubCache(
  (key) => {
    const [login, , from, to] = key.split(" ");
    return githubQuery(
      `
        query UserContributions($username: String!, $from: DateTime, $to: DateTime) {
          ${QUOTA_FIELDS}
          user(login: $username) {
            contributionsCollection(from: $from, to: $to) {
              contributionCalendar {
                totalContributions
                months {
                  firstDay
                  name
                }
                weeks {
                  firstDay
                  contributionDays {
                    date
                    contributionCount
                    contributionLevel
                    weekday
                  }
                }
              }
            }
          }
        }
      `,
      { username: login, from, to },
      ContributionCalendar,
    ).pipe(
      Effect.map((response): Contributions => {
        const calendar = response.user.contributionsCollection.contributionCalendar;
        return {
          total: calendar.totalContributions,
          weeks: calendar.weeks.map((week) => ({
            firstDay: week.firstDay,
            days: week.contributionDays.map((day) => ({
              date: day.date,
              count: day.contributionCount,
              level: LEVELS[day.contributionLevel] ?? 0,
              weekday: day.weekday,
            })),
          })),
          months: [...calendar.months],
          rangeEndYmd: to.slice(0, 10),
        };
      }),
    );
  },
  (key) => contributionsTtlMs(key.split(" ")[1]),
);

/**
 * Contributions for a calendar year, or for the last 365 days when `year` is `LATEST_YEAR`. Callers
 * must check the year first (`isContributionYear`).
 */
export function getContributions(
  username: string,
  year: string,
): Effect.Effect<Contributions, GithubError> {
  const { from, to } = contributionRange(year);
  return Cache.get(contributions, `${userKey(username)} ${year} ${from} ${to}`);
}

const RepoFields = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  description: Schema.NullOr(Schema.String),
  stargazerCount: Schema.Number,
  forkCount: Schema.Number,
  primaryLanguage: Schema.NullOr(
    Schema.Struct({ name: Schema.String, color: Schema.NullOr(Schema.String) }),
  ),
  latestRelease: Schema.NullOr(Schema.Struct({ tagName: Schema.String })),
  pushedAt: Schema.NullOr(Schema.String),
});

const REPO_FIELDS = `
  id
  name
  description
  stargazerCount
  forkCount
  primaryLanguage {
    name
    color
  }
  latestRelease {
    tagName
  }
  pushedAt
`;

function normalizeRepo(repo: typeof RepoFields.Type): Repo {
  return {
    id: repo.id,
    name: repo.name,
    description: repo.description,
    language: repo.primaryLanguage?.name ?? null,
    languageColor: repo.primaryLanguage?.color ?? null,
    stargazers: repo.stargazerCount,
    forks: repo.forkCount,
    release: repo.latestRelease?.tagName ?? null,
    updatedAt: repo.pushedAt,
  };
}

const RepoPage = Schema.Struct({
  nodes: Schema.Array(RepoFields),
  pageInfo: Schema.Struct({ hasNextPage: Schema.Boolean, endCursor: Schema.NullOr(Schema.String) }),
});

/** One page of the owner's public repositories, most recently updated first. */
const OWNER_REPOS_PAGE = `
  repositories(
    first: ${REPO_PAGE_SIZE}
    after: $after
    ownerAffiliations: OWNER
    orderBy: { field: UPDATED_AT, direction: DESC }
    privacy: PUBLIC
    isFork: false
  ) {
    nodes { ${REPO_FIELDS} }
    pageInfo { hasNextPage endCursor }
  }
`;

const FirstRepoPage = Schema.Struct({
  user: Schema.Struct({
    pinnedItems: Schema.Struct({
      nodes: Schema.Array(RepoFields),
    }),
    repositories: RepoPage,
  }),
});

const NextRepoPage = Schema.Struct({ user: Schema.Struct({ repositories: RepoPage }) });

const repoLists = githubCache(
  (login) =>
    Effect.gen(function* () {
      const first = yield* githubQuery(
        `
          query UserRepos($username: String!, $after: String) {
            ${QUOTA_FIELDS}
            user(login: $username) {
              pinnedItems(first: 6, types: REPOSITORY) {
                nodes {
                  ... on Repository { ${REPO_FIELDS} }
                }
              }
              ${OWNER_REPOS_PAGE}
            }
          }
        `,
        { username: login, after: null },
        FirstRepoPage,
      );
      const pinned = first.user.pinnedItems.nodes.map(normalizeRepo);

      const nodes = [...first.user.repositories.nodes];
      let page = first.user.repositories.pageInfo;
      for (let i = 1; i < MAX_REPO_PAGES && page.hasNextPage; i++) {
        const next = yield* githubQuery(
          `
            query MoreUserRepos($username: String!, $after: String) {
              ${QUOTA_FIELDS}
              user(login: $username) {
                ${OWNER_REPOS_PAGE}
              }
            }
          `,
          { username: login, after: page.endCursor },
          NextRepoPage,
        );
        nodes.push(...next.user.repositories.nodes);
        page = next.user.repositories.pageInfo;
      }

      return { pinned, owned: nodes.map(normalizeRepo) } satisfies RepoLists;
    }),
  () => TTL_SHORT,
);

/** The pinned repositories and the owner's public ones, most recently updated first. */
export function getRepoLists(username: string): Effect.Effect<RepoLists, GithubError> {
  return Cache.get(repoLists, userKey(username));
}

/** GitHub lists at most 100 per page. Few users are public members of more. */
const Organizations = Schema.Array(
  Schema.Struct({ login: Schema.String, avatar_url: Schema.String }),
);

/** GraphQL needs a token with the `read:org` scope for organizations. REST doesn't. */
const organizations = githubCache(
  (login) =>
    githubRest(`/users/${encodeURIComponent(login)}/orgs?per_page=100`, Organizations).pipe(
      Effect.map((orgs) =>
        orgs.map((org): Organization => ({
          login: org.login,
          avatarUrl: org.avatar_url,
        })),
      ),
    ),
  () => TTL_SHORT,
);

/** The organizations the user is a public member of. Private memberships aren't listed. */
export function getOrganizations(username: string): Effect.Effect<Organization[], GithubError> {
  return Cache.get(organizations, userKey(username));
}
