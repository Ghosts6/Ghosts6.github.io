import React from 'react';

interface EmptyProjectsProps {
  category: string;
  query: string;
  matchCount: number;
  onReset: (keepQuery: boolean) => void;
}

export default function EmptyProjects({ category, query, matchCount, onReset }: EmptyProjectsProps) {
  return (
    <section className="rounded-2xl border border-slate-300 dark:border-slate-600 bg-secondary dark:bg-dark-secondary px-4 py-7 sm:py-10 text-center shadow-sm">
      <svg aria-hidden="true" className="mx-auto mb-3 w-36 sm:w-44" viewBox="0 0 180 124" fill="none">
        <ellipse cx="90" cy="115" rx="49" ry="5" fill="#64748b" opacity=".22" />
        <circle cx="90" cy="61" r="56" fill="#60a5fa" opacity=".14" />
        <path d="M25 45h12m-6-6v12m115-21h14m-7-7v14M30 85h8m-4-4v8" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" />
        <g className="search-ghost">
          <path d="M49 100V55a39 39 0 0 1 78 0v45q0 8-7 4l-12-9-13 10q-7 5-13 0L69 95l-13 9q-7 4-7-4Z" fill="#f8fafc" stroke="#2563eb" strokeLinejoin="round" strokeWidth="4" />
          <path d="M74 53v8m26-8v8" stroke="#172554" strokeWidth="7" strokeLinecap="round" />
          <circle cx="87" cy="73" r="4" fill="#172554" />
          <path d="M61 68h7m38 0h7" stroke="#fda4af" strokeWidth="4" strokeLinecap="round" />
        </g>
        <g className="search-lens">
          <path d="m134 85 21 21" stroke="#1e40af" strokeWidth="12" strokeLinecap="round" />
          <circle cx="117" cy="68" r="24" fill="#93c5fd" fillOpacity=".45" stroke="#1d4ed8" strokeWidth="6" />
          <path d="M104 64q2-9 12-10" stroke="white" strokeWidth="4" strokeLinecap="round" />
        </g>
      </svg>
      <h2 className="font-display text-2xl sm:text-3xl font-bold">No projects in sight</h2>
      <p className="mx-auto mt-2 max-w-md break-words">
        No matches for <strong>“{query}”</strong>{category !== 'All' && <> in <strong>{category}</strong></>}.
        {!matchCount && (category === 'All' ? ' Try a shorter name or a technology like Python.' : ' Try another name or technology.')}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
        {matchCount > 0 && (
          <button type="button" onClick={() => onReset(true)}
            className="inline-flex min-h-[44px] items-center rounded-full bg-accent px-5 py-2 font-semibold text-white hover:bg-accent-hover dark:bg-dark-accent dark:text-gray-900 dark:hover:bg-dark-accent-hover">
            Show {matchCount} {matchCount === 1 ? 'match' : 'matches'} across all categories
          </button>
        )}
        <button type="button" onClick={() => onReset(false)}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 font-semibold ${matchCount
            ? 'text-accent dark:text-dark-accent underline underline-offset-4'
            : 'rounded-full bg-accent px-5 py-2 text-white hover:bg-accent-hover dark:bg-dark-accent dark:text-gray-900 dark:hover:bg-dark-accent-hover'}`}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 4v6h6M3 10a9 9 0 1 1 2 8" />
          </svg>
          Clear filters
        </button>
      </div>
    </section>
  );
}
