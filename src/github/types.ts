export interface GithubUser {
  login: string;
  name: string | null;
  avatarUrl: string;
  /** When the account was created (ISO). The studio offers contribution years from then on. */
  createdAt: string;
  /** Public repositories the user owns, forks included, like the count on their profile. */
  publicRepos: number;
  followers: number;
  following: number;
  pullRequests: number;
}

/** An organization the user is a public member of. */
export interface Organization {
  login: string;
  avatarUrl: string;
}

export interface Repo {
  id: string;
  name: string;
  description: string | null;
  language: string | null;
  languageColor: string | null;
  stargazers: number;
  forks: number;
  release: string | null;
  updatedAt: string | null;
}

/** A user's pinned repositories and all their public ones (newest first). */
export interface RepoLists {
  pinned: Repo[];
  owned: Repo[];
}

export type ContributionDay = {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  /** 0 = Sunday … 6 = Saturday. */
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6;
};

export interface ContributionWeek {
  /** YYYY-MM-DD. The first week of a range can start mid-week. */
  firstDay: string;
  days: ContributionDay[];
}

export interface ContributionMonth {
  /** YYYY-MM-DD. */
  firstDay: string;
  /** E.g. "January". */
  name: string;
}

/** GitHub's contribution calendar. Each week is a grid column, and `months` gives the labels. */
export interface Contributions {
  total: number;
  weeks: ContributionWeek[];
  months: ContributionMonth[];
  /** Last day of the requested range (YYYY-MM-DD). Months after it get no label. */
  rangeEndYmd: string;
}
