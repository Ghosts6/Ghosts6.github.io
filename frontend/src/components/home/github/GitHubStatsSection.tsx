import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { GitHubStats } from '../../../hooks/useGitHubStats';
import { compact, full, parseDay, relativeTime, sectionCard, sectionSubtitle, sectionTitle, shortDate } from './format';

/* ---------- Stat tiles ---------- */

const StatTile: React.FC<{ label: string; value: number; hint?: string }> = ({ label, value, hint }) => (
  <div className="rounded-lg border border-gray-200 bg-primary/50 p-4 text-left dark:border-gray-600 dark:bg-dark-primary/40">
    <p className="text-sm text-text/70 dark:text-dark-text/70">{label}</p>
    <p className="mt-1 font-display text-3xl font-semibold tabular-nums" title={full(value)}>
      {compact(value)}
    </p>
    {hint && <p className="mt-1 text-xs text-text/80 dark:text-dark-text/80">{hint}</p>}
  </div>
);

/* ---------- Streak ---------- */

const StreakPanel: React.FC<{ stats: GitHubStats }> = ({ stats }) => {
  const { current, longest } = stats.streak;
  const since = shortDate(stats.user.createdAt.slice(0, 10));
  const items = [
    { label: 'Total contributions', value: full(stats.totals.contributions), detail: `${since} – present` },
    {
      label: 'Current streak',
      value: `${current.length} day${current.length === 1 ? '' : 's'}`,
      detail: current.length ? `Since ${shortDate(current.start)}` : 'Start one today',
      highlight: true,
    },
    {
      label: 'Longest streak',
      value: `${longest.length} days`,
      detail: `${shortDate(longest.start)} – ${shortDate(longest.end)}`,
    },
  ];
  return (
    <div className="grid divide-y divide-gray-200 rounded-lg border border-gray-200 dark:divide-gray-600 dark:border-gray-600 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {items.map((item) => (
        <div key={item.label} className="p-4 text-center">
          <p className="text-sm text-text/70 dark:text-dark-text/70">{item.label}</p>
          <p
            className={`mt-1 font-display text-2xl font-semibold tabular-nums ${
              item.highlight ? 'text-accent dark:text-dark-accent' : ''
            }`}
          >
            {item.highlight && <span aria-hidden="true">🔥 </span>}
            {item.value}
          </p>
          <p className="mt-1 text-xs text-text/80 dark:text-dark-text/80">{item.detail}</p>
        </div>
      ))}
    </div>
  );
};

/* ---------- Languages: thin segmented bar + legend ---------- */

const LanguageBar: React.FC<{ languages: GitHubStats['languages'] }> = ({ languages }) => (
  <div>
    <h3 className="mb-3 text-left text-sm font-semibold uppercase tracking-wide text-text/70 dark:text-dark-text/70">
      Languages by code size
    </h3>
    <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full" role="img" aria-label={languages.map((l) => `${l.name} ${l.percent}%`).join(', ')}>
      {languages.map((l) => (
        <span
          key={l.name}
          title={`${l.name} · ${l.percent}%`}
          className="h-full first:rounded-l-full last:rounded-r-full"
          style={{ width: `${l.percent}%`, backgroundColor: l.color }}
        />
      ))}
    </div>
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
      {languages.map((l) => (
        <li key={l.name} className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: l.color }} aria-hidden="true" />
          <span>{l.name}</span>
          <span className="tabular-nums text-text/80 dark:text-dark-text/80">{l.percent}%</span>
        </li>
      ))}
    </ul>
  </div>
);

/* ---------- Contribution heatmap: one-hue sequential ramp ---------- */

// Level 0 is the empty track; 1-4 step light->dark (dark mode flips to dark->light).
const LEVEL_CLASSES = [
  'bg-gray-200 dark:bg-gray-600/60',
  'bg-blue-200 dark:bg-blue-900',
  'bg-blue-400 dark:bg-blue-700',
  'bg-blue-600 dark:bg-blue-500',
  'bg-blue-900 dark:bg-blue-300',
];

const quantile = (sorted: number[], q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? 0;

const CELL = 12;
const GAP = 3;

const ContributionHeatmap: React.FC<{ calendar: GitHubStats['calendar']; total: number }> = ({ calendar, total }) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);

  const { weeks, months, levelFor } = useMemo(() => {
    const start = calendar.start ? parseDay(calendar.start) : new Date();
    const lead = start.getDay(); // pad so rows are Sun..Sat
    const cells: ({ date: Date; count: number } | null)[] = [
      ...Array.from({ length: lead }, () => null),
      ...calendar.counts.map((count, i) => {
        const date = new Date(start);
        date.setDate(start.getDate() + i);
        return { date, count };
      }),
    ];
    const cols: typeof cells[] = [];
    for (let i = 0; i < cells.length; i += 7) cols.push(cells.slice(i, i + 7));

    const labels: { col: number; label: string }[] = [];
    cols.forEach((col, i) => {
      const first = col.find((c) => c && c.date.getDate() <= 7);
      if (first && first.date.getDate() <= 7 && (labels.length === 0 || labels[labels.length - 1].col < i - 2)) {
        labels.push({ col: i, label: first.date.toLocaleDateString('en', { month: 'short' }) });
      }
    });

    const nonZero = calendar.counts.filter((c) => c > 0).sort((a, b) => a - b);
    const q = [quantile(nonZero, 0.25), quantile(nonZero, 0.5), quantile(nonZero, 0.75)];
    const level = (c: number) => (c === 0 ? 0 : c <= q[0] ? 1 : c <= q[1] ? 2 : c <= q[2] ? 3 : 4);
    return { weeks: cols, months: labels, levelFor: level };
  }, [calendar]);

  // Keep the most recent weeks in view on narrow screens, including after resizes.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    const toEnd = () => {
      el.scrollLeft = el.scrollWidth;
    };
    toEnd();
    const observer = new ResizeObserver(toEnd);
    observer.observe(el);
    return () => observer.disconnect();
  }, [weeks.length]);

  const showTip = (e: React.MouseEvent<HTMLSpanElement>, cell: { date: Date; count: number }) => {
    const host = scrollRef.current?.parentElement?.getBoundingClientRect();
    const rect = e.currentTarget.getBoundingClientRect();
    if (!host) return;
    const day = cell.date.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    setTip({
      x: rect.left - host.left + rect.width / 2,
      y: rect.top - host.top,
      text: `${cell.count === 0 ? 'No' : full(cell.count)} contribution${cell.count === 1 ? '' : 's'} · ${day}`,
    });
  };

  const width = weeks.length * (CELL + GAP);

  return (
    <div>
      <h3 className="mb-3 text-left text-sm font-semibold uppercase tracking-wide text-text/70 dark:text-dark-text/70">
        {full(total)} contributions in the last year
      </h3>
      <div className="relative">
        <div ref={scrollRef} role="region" aria-label="Contribution history" tabIndex={0} className="overflow-x-auto pb-2 focus-visible:outline focus-visible:outline-2" onMouseLeave={() => setTip(null)}>
          <div style={{ width }} className="mx-auto">
            <div className="relative mb-1 h-4 text-xs text-text/80 dark:text-dark-text/80" aria-hidden="true">
              {months.map((m) => (
                <span key={m.col} className="absolute" style={{ left: m.col * (CELL + GAP) }}>
                  {m.label}
                </span>
              ))}
            </div>
            <div
              className="flex"
              style={{ gap: GAP }}
              role="img"
              aria-label={`Contribution calendar: ${full(total)} contributions in the last year.`}
            >
              {weeks.map((week, wi) => (
                <div key={wi} className="flex flex-col" style={{ gap: GAP }}>
                  {week.map((cell, di) =>
                    cell ? (
                      <span
                        key={di}
                        className={`block rounded-sm ${LEVEL_CLASSES[levelFor(cell.count)]}`}
                        style={{ width: CELL, height: CELL }}
                        onMouseEnter={(e) => showTip(e, cell)}
                      />
                    ) : (
                      <span key={di} style={{ width: CELL, height: CELL }} />
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
        {tip && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-gray-900 px-2.5 py-1.5 text-xs text-white shadow-lg dark:bg-gray-100 dark:text-gray-900"
            style={{ left: tip.x, top: tip.y - 6 }}
          >
            {tip.text}
          </div>
        )}
      </div>
      <div className="mt-2 flex items-center justify-end gap-1.5 text-xs text-text/80 dark:text-dark-text/80" aria-hidden="true">
        <span>Less</span>
        {LEVEL_CLASSES.map((cls) => (
          <span key={cls} className={`block rounded-sm ${cls}`} style={{ width: CELL, height: CELL }} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
};

/* ---------- Section ---------- */

const GitHubStatsSection: React.FC<{ stats: GitHubStats }> = ({ stats }) => {
  const t = stats.totals;
  return (
    <div className={sectionCard}>
      <h2 className={sectionTitle}>GitHub Stats</h2>
      <p className={sectionSubtitle}>
        Live from the GitHub API · updated {relativeTime(stats.generatedAt)}
      </p>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <StatTile label="Commits" value={t.commits} hint="all time" />
        <StatTile label="Pull requests" value={t.pullRequests} />
        <StatTile label="Stars earned" value={t.stars} />
        <StatTile label="Contributed to" value={t.contributedTo} hint="other repos" />
        <StatTile label="Public repos" value={t.publicRepos} />
        <StatTile label="Followers" value={stats.user.followers} />
      </div>

      <div className="mt-6">
        <StreakPanel stats={stats} />
      </div>

      <div className="mt-8">
        <ContributionHeatmap calendar={stats.calendar} total={t.lastYearContributions} />
      </div>

      <div className="mt-8">
        <LanguageBar languages={stats.languages} />
      </div>

      <p className="mt-6 text-right text-sm">
        <a
          href={stats.user.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-accent hover:underline dark:text-dark-accent"
        >
          View profile on GitHub →
        </a>
      </p>
    </div>
  );
};

export default GitHubStatsSection;
