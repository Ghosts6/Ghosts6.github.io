import React from 'react';
import type { GitHubStats } from '../../../hooks/useGitHubStats';
import { full, sectionCard, sectionSubtitle, sectionTitle } from './format';

interface RepoCardProps {
  nameWithOwner: string;
  url: string;
  description: string | null;
  stars: number;
  forks?: number;
  language: string | null;
  languageColor: string | null;
  /** When set, shows a contribution bar scaled against `maxContributions`. */
  contributions?: number;
  maxContributions?: number;
  hideOwner?: boolean;
}

const RepoCard: React.FC<RepoCardProps> = ({
  nameWithOwner,
  url,
  description,
  stars,
  forks,
  language,
  languageColor,
  contributions,
  maxContributions = 1,
  hideOwner,
}) => {
  const [owner, name] = nameWithOwner.split('/');
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col rounded-lg border border-gray-200 bg-primary/50 p-4 text-left transition-colors hover:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:border-gray-600 dark:bg-dark-primary/40 dark:hover:border-dark-accent"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 truncate">
          {!hideOwner && <span className="text-sm text-text/70 dark:text-dark-text/70">{owner}/</span>}
          <span className="font-semibold text-accent group-hover:underline dark:text-dark-accent">{name}</span>
        </p>
        <span className="shrink-0 text-sm tabular-nums text-text/70 dark:text-dark-text/70">
          <span title="Stars">★ {full(stars)}</span>
          {forks !== undefined && forks > 0 && <span title="Forks" className="ml-3">⑂ {full(forks)}</span>}
        </span>
      </div>
      {description && <p className="mt-1 line-clamp-2 text-sm leading-relaxed">{description}</p>}

      <div className="mt-auto pt-3">
        {contributions !== undefined && (
          <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-blue-100 dark:bg-blue-950" aria-hidden="true">
            <div
              className="h-full rounded-full bg-accent dark:bg-dark-accent"
              style={{ width: `${(contributions / maxContributions) * 100}%` }}
            />
          </div>
        )}
        <div className="flex items-center justify-between text-xs text-text/70 dark:text-dark-text/70">
          <span className="inline-flex items-center gap-1.5">
            {language && (
              <>
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: languageColor || '#8b949e' }}
                  aria-hidden="true"
                />
                {language}
              </>
            )}
          </span>
          {contributions !== undefined && (
            <span className="font-medium tabular-nums">
              {full(contributions)} contribution{contributions === 1 ? '' : 's'}
            </span>
          )}
        </div>
      </div>
    </a>
  );
};

const GroupHeading: React.FC<{ icon: string; title: string; hint: string }> = ({ icon, title, hint }) => (
  <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-left">
    <h3 className="font-display text-lg font-semibold">
      <span aria-hidden="true">{icon} </span>
      {title}
    </h3>
    <span className="text-sm text-text/60 dark:text-dark-text/60">{hint}</span>
  </div>
);

const TopContributedSection: React.FC<{ stats: GitHubStats }> = ({ stats }) => {
  const pinned = (stats.pinned ?? []).slice(0, 4);
  const outside = stats.topContributed.slice(0, 2);
  const max = Math.max(1, ...outside.map((r) => r.contributions));

  return (
    <div className={sectionCard}>
      <h2 className={sectionTitle}>Top Contributed Repos</h2>
      <p className={sectionSubtitle}>My pinned projects, plus where I contribute most outside my own account</p>

      {pinned.length > 0 && (
        <section>
          <GroupHeading icon="📌" title="Pinned projects" hint="Selected on my GitHub profile" />
          <ul className="grid gap-3 md:grid-cols-2">
            {pinned.map((repo) => (
              <li key={repo.nameWithOwner}>
                <RepoCard {...repo} hideOwner />
              </li>
            ))}
          </ul>
        </section>
      )}

      {outside.length > 0 && (
        <section className={pinned.length > 0 ? 'mt-8' : ''}>
          <GroupHeading icon="🤝" title="Outside my account" hint="Ranked by my commits and pull requests" />
          <ol className="grid gap-3 md:grid-cols-2">
            {outside.map((repo) => (
              <li key={repo.nameWithOwner}>
                <RepoCard {...repo} maxContributions={max} />
              </li>
            ))}
          </ol>
        </section>
      )}

      {pinned.length === 0 && outside.length === 0 && (
        <p className="text-center text-text/70 dark:text-dark-text/70">No repositories to show yet.</p>
      )}
    </div>
  );
};

export default TopContributedSection;
