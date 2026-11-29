import { useEffect, useState } from 'react';

export interface StreakSpan {
  length: number;
  start: string | null;
  end: string | null;
}

export interface LanguageShare {
  name: string;
  color: string;
  percent: number;
}

export interface ContributedRepo {
  nameWithOwner: string;
  url: string;
  description: string | null;
  stars: number;
  language: string | null;
  languageColor: string | null;
  contributions: number;
}

export interface PinnedRepo {
  nameWithOwner: string;
  url: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  languageColor: string | null;
}

export interface GitHubStats {
  generatedAt: string;
  user: {
    login: string;
    name: string | null;
    url: string;
    createdAt: string;
    followers: number;
  };
  totals: {
    stars: number;
    forks: number;
    publicRepos: number;
    commits: number;
    pullRequests: number;
    issues: number;
    reviews: number;
    contributions: number;
    contributedTo: number;
    lastYearContributions: number;
    languageCount: number;
  };
  streak: { current: StreakSpan; longest: StreakSpan };
  languages: LanguageShare[];
  /** Missing in snapshots generated before pinned repos were added. */
  pinned?: PinnedRepo[];
  topContributed: ContributedRepo[];
  calendar: { start: string | null; counts: number[] };
}

type State =
  | { status: 'loading'; data: null }
  | { status: 'ready'; data: GitHubStats }
  | { status: 'error'; data: null };

const STATS_URL = `${process.env.PUBLIC_URL || ''}/data/github-stats.json`;

// One request shared by every component on the page.
let pending: Promise<GitHubStats> | null = null;
const loadStats = () => {
  pending ??= fetch(STATS_URL).then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json() as Promise<GitHubStats>;
  });
  pending.catch(() => {
    pending = null; // allow a retry on the next mount
  });
  return pending;
};

const useGitHubStats = (): State => {
  const [state, setState] = useState<State>({ status: 'loading', data: null });

  useEffect(() => {
    let alive = true;
    loadStats()
      .then((data) => alive && setState({ status: 'ready', data }))
      .catch(() => alive && setState({ status: 'error', data: null }));
    return () => {
      alive = false;
    };
  }, []);

  return state;
};

export default useGitHubStats;
