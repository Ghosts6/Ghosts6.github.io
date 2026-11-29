import React from 'react';
import useGitHubStats from '../../hooks/useGitHubStats';
import GitHubStatsSection from './github/GitHubStatsSection';
import TrophiesSection from './github/TrophiesSection';
import TopContributedSection from './github/TopContributedSection';
import DevQuoteSection from './github/DevQuoteSection';
import MemeGenerator from './MemeGenerator';
import { sectionCard } from './github/format';

const Skeleton: React.FC<{ height: string }> = ({ height }) => (
  <div className={`${sectionCard} animate-pulse`} role="status" aria-label="Loading GitHub stats">
    <div className="mx-auto mb-6 h-8 w-48 rounded bg-gray-300 dark:bg-gray-600" />
    <div className={`${height} rounded-lg bg-gray-200 dark:bg-gray-700`} />
  </div>
);

const Unavailable: React.FC = () => (
  <div className={`${sectionCard} text-center`}>
    <h2 className="font-display text-2xl font-bold text-accent dark:text-dark-accent">GitHub Stats</h2>
    <p className="mt-2 text-text/70 dark:text-dark-text/70">
      Stats couldn't be loaded right now.{' '}
      <a href="https://github.com/Ghosts6" target="_blank" rel="noopener noreferrer" className="text-accent underline dark:text-dark-accent">
        See my GitHub profile
      </a>
      .
    </p>
  </div>
);

/**
 * GitHub stats, trophies and top repos are rendered from
 * public/data/github-stats.json, generated at build time by
 * scripts/fetch-github-stats.mjs. No third-party widget services.
 */
const GitHubWidgets: React.FC = () => {
  const { status, data } = useGitHubStats();

  return (
    <div className="max-w-5xl mx-auto px-4 space-y-16">
      {status === 'loading' && (
        <>
          <Skeleton height="h-80" />
          <Skeleton height="h-64" />
        </>
      )}
      {status === 'error' && <Unavailable />}
      {status === 'ready' && data && (
        <>
          <GitHubStatsSection stats={data} />
          <TrophiesSection stats={data} />
        </>
      )}

      <DevQuoteSection />

      {status === 'ready' && data && <TopContributedSection stats={data} />}

      <MemeGenerator />
    </div>
  );
};

export default GitHubWidgets;
