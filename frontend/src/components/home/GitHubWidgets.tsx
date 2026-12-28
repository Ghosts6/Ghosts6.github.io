import React from 'react';
import { LoadingPanel } from '../common/ContentBoundary';
import useGitHubStats from '../../hooks/useGitHubStats';
import GitHubStatsSection from './github/GitHubStatsSection';
import TrophiesSection from './github/TrophiesSection';
import TopContributedSection from './github/TopContributedSection';
import { sectionCard } from './github/format';

/**
 * GitHub stats, trophies and top repos are rendered from
 * public/data/github-stats.json, generated at build time by
 * scripts/fetch-github-stats.mjs. No third-party widget services.
 */
const GitHubWidgets: React.FC = () => {
  const { status, data, retry } = useGitHubStats();

  if (status === 'loading') return <LoadingPanel label="GitHub activity" />;

  return (
    <div className="max-w-5xl mx-auto px-4 space-y-16">
      {status === 'error' && (
        <div className={`${sectionCard} text-center`}>
          <h2 className="font-display text-2xl font-bold">GitHub activity</h2>
          <p role="alert" className="mt-2">The stats and repositories couldn’t load.</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
            <button type="button" onClick={retry} className="min-h-[44px] rounded-full bg-accent px-5 font-semibold text-white hover:bg-accent-hover">
              Try again
            </button>
            <a href="https://github.com/Ghosts6" target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center font-semibold underline">View GitHub profile</a>
          </div>
        </div>
      )}
      {status === 'ready' && data && (
        <>
          <TopContributedSection stats={data} />
          <GitHubStatsSection stats={data} />
          <TrophiesSection stats={data} />
        </>
      )}
    </div>
  );
};

export default GitHubWidgets;
