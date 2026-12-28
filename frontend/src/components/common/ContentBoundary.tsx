import React, { Suspense } from 'react';

type Props = {
  label: string;
  height?: string;
  children: React.ReactNode;
};

export function LoadingPanel({ label, height = 'min-h-[240px]' }: Omit<Props, 'children'>) {
  return (
    <div role="status" className={`mx-auto max-w-5xl px-4 ${height}`}>
      <div className="rounded-xl bg-secondary dark:bg-dark-secondary p-7 shadow-sm">
        <div className="flex items-center gap-3 font-semibold text-accent dark:text-dark-accent">
          <span aria-hidden="true" className="h-5 w-5 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />
          Loading {label}…
        </div>
        <div aria-hidden="true" className="mt-6 space-y-3 motion-safe:animate-pulse">
          <div className="h-4 rounded bg-slate-200 dark:bg-slate-600" />
          <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-600" />
          <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-600" />
        </div>
      </div>
    </div>
  );
}

// A rejected React.lazy import stays cached until the page reloads.
export default class ContentBoundary extends React.Component<Props> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    const { label, height, children } = this.props;
    if (this.state.failed) {
      return (
        <div className="mx-auto max-w-xl rounded-xl bg-secondary p-7 text-center dark:bg-dark-secondary shadow-sm">
          <p role="alert" className="font-semibold">We couldn’t load {label}.</p>
          <button type="button" onClick={() => window.location.reload()}
            className="mt-4 min-h-[44px] rounded-full bg-accent px-5 font-semibold text-white hover:bg-accent-hover">
            Reload page
          </button>
        </div>
      );
    }
    return <Suspense fallback={<LoadingPanel label={label} height={height} />}>{children}</Suspense>;
  }
}
