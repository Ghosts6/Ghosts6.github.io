import React from 'react';
import type { GitHubStats } from '../../../hooks/useGitHubStats';
import { compact, full, sectionCard, sectionSubtitle, sectionTitle } from './format';

interface TrophyDef {
  id: string;
  title: string;
  unit: string;
  icon: string;
  /** Thresholds for Bronze, Silver, Gold, Platinum. */
  tiers: [number, number, number, number];
  value: (s: GitHubStats) => number;
}

const TROPHIES: TrophyDef[] = [
  { id: 'commits', title: 'Committer', unit: 'commits', icon: '⌨️', tiers: [100, 500, 1000, 2500], value: (s) => s.totals.commits },
  { id: 'contrib', title: 'Contributor', unit: 'contributions', icon: '📈', tiers: [100, 500, 1500, 3000], value: (s) => s.totals.contributions },
  { id: 'streak', title: 'Consistency', unit: 'day best streak', icon: '🔥', tiers: [7, 30, 60, 100], value: (s) => s.streak.longest.length },
  { id: 'prs', title: 'Pull Requester', unit: 'pull requests', icon: '🔀', tiers: [10, 25, 50, 100], value: (s) => s.totals.pullRequests },
  { id: 'oss', title: 'Collaborator', unit: 'repos contributed to', icon: '🤝', tiers: [1, 5, 10, 25], value: (s) => s.totals.contributedTo },
  { id: 'langs', title: 'Polyglot', unit: 'languages', icon: '🌐', tiers: [3, 6, 10, 15], value: (s) => s.totals.languageCount },
  { id: 'stars', title: 'Stargazer', unit: 'stars', icon: '⭐', tiers: [10, 50, 100, 500], value: (s) => s.totals.stars },
  { id: 'followers', title: 'Influencer', unit: 'followers', icon: '👥', tiers: [10, 50, 100, 500], value: (s) => s.user.followers },
  {
    id: 'years',
    title: 'Veteran',
    unit: 'years on GitHub',
    icon: '🗓️',
    tiers: [1, 2, 4, 6],
    value: (s) => Math.floor((Date.now() - new Date(s.user.createdAt).getTime()) / (365.25 * 864e5)),
  },
];

const TIERS = [
  { name: 'Locked', ring: 'ring-gray-300 dark:ring-gray-600', badge: 'bg-gray-200 text-text/70 dark:bg-gray-700 dark:text-dark-text/70', cup: '#9ca3af' },
  { name: 'Bronze', ring: 'ring-[#cd7f32]/60', badge: 'bg-[#cd7f32]/15 text-[#8a4b12] dark:text-[#f0b27a]', cup: '#cd7f32' },
  { name: 'Silver', ring: 'ring-slate-400/70', badge: 'bg-slate-400/20 text-slate-700 dark:text-slate-200', cup: '#9aa5b1' },
  { name: 'Gold', ring: 'ring-amber-400/70', badge: 'bg-amber-400/20 text-amber-800 dark:text-amber-200', cup: '#e3b341' },
  { name: 'Platinum', ring: 'ring-sky-300/80', badge: 'bg-sky-300/20 text-sky-800 dark:text-sky-200', cup: '#7dd3fc' },
];

const tierOf = (value: number, tiers: number[]) => tiers.filter((t) => value >= t).length;

const Cup: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
    <path d="M14 6h20v10a10 10 0 0 1-20 0V6z" fill={color} />
    <path d="M14 9H8v3a7 7 0 0 0 7 7M34 9h6v3a7 7 0 0 1-7 7" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
    <rect x="21" y="25" width="6" height="8" fill={color} />
    <rect x="15" y="33" width="18" height="5" rx="1.5" fill={color} />
    <path d="M19 10v5a5 5 0 0 0 3 4.6" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const TrophyCard: React.FC<{ def: TrophyDef; stats: GitHubStats }> = ({ def, stats }) => {
  const value = def.value(stats);
  const tier = tierOf(value, def.tiers);
  const style = TIERS[tier];
  const next = def.tiers[tier];
  const prev = tier === 0 ? 0 : def.tiers[tier - 1];
  const progress = next ? Math.min(100, ((value - prev) / (next - prev)) * 100) : 100;

  return (
    <li
      className={`flex flex-col items-center rounded-xl bg-primary/50 p-4 text-center ring-2 dark:bg-dark-primary/40 ${style.ring} ${
        tier === 0 ? 'opacity-70' : ''
      }`}
    >
      <div className="relative">
        <Cup color={style.cup} />
        <span className="absolute -right-2 -top-1 text-lg" aria-hidden="true">
          {def.icon}
        </span>
      </div>
      <p className="mt-2 font-display font-semibold">{def.title}</p>
      <span className={`mt-1 rounded-full px-2 py-0.5 text-xs font-semibold ${style.badge}`}>{style.name}</span>
      <p className="mt-2 text-sm">
        <span className="font-semibold tabular-nums" title={full(value)}>
          {compact(value)}
        </span>{' '}
        <span className="text-text/70 dark:text-dark-text/70">{def.unit}</span>
      </p>
      <div
        className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-blue-100 dark:bg-blue-950"
        role="progressbar"
        aria-label={next ? `${def.title}: progress to ${TIERS[tier + 1].name}` : `${def.title}: max tier reached`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <div className="h-full rounded-full bg-accent dark:bg-dark-accent" style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-1 text-xs text-text/60 dark:text-dark-text/60">
        {next ? `${compact(next - value)} to ${TIERS[tier + 1].name}` : 'Max tier'}
      </p>
    </li>
  );
};

const TrophiesSection: React.FC<{ stats: GitHubStats }> = ({ stats }) => {
  const earned = TROPHIES.filter((d) => tierOf(d.value(stats), d.tiers) > 0).length;
  return (
    <div className={sectionCard}>
      <h2 className={sectionTitle}>GitHub Trophies</h2>
      <p className={sectionSubtitle}>
        {earned} of {TROPHIES.length} unlocked · tiers calculated from live stats
      </p>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {TROPHIES.map((def) => (
          <TrophyCard key={def.id} def={def} stats={stats} />
        ))}
      </ul>
    </div>
  );
};

export default TrophiesSection;
