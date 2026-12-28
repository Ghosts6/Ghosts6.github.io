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

const useGitHubStats = () => {
  const [state, setState] = useState<State>({ status: 'loading', data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    let mounted = true;

    async function load() {
      try {
        const response = await fetch(STATS_URL, { signal: controller.signal });
        if (!response.ok) throw new Error('GitHub stats unavailable');
        const data: GitHubStats = await response.json();
        if (!data?.user || !data.totals || !data.streak?.current || !data.streak.longest ||
            !Array.isArray(data.calendar?.counts) || !Array.isArray(data.languages) ||
            !Array.isArray(data.topContributed)) throw new Error('Incomplete GitHub stats');
        if (mounted) setState({ status: 'ready', data });
      } catch {
        if (mounted) setState({ status: 'error', data: null });
      } finally {
        window.clearTimeout(timeout);
      }
    }
    load();
    return () => {
      mounted = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [attempt]);

  function retry() {
    setState({ status: 'loading', data: null });
    setAttempt(value => value + 1);
  }

  return { ...state, retry };
};

export default useGitHubStats;
