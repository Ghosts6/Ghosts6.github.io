const compactFormatter = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const fullFormatter = new Intl.NumberFormat('en');

/** 1,284 below 10k; 12.9K above. */
export const compact = (n: number) => (n < 10000 ? fullFormatter.format(n) : compactFormatter.format(n));
export const full = (n: number) => fullFormatter.format(n);

export const parseDay = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const shortDate = (iso: string | null, withYear = true) =>
  iso
    ? parseDay(iso).toLocaleDateString('en', {
        month: 'short',
        day: 'numeric',
        ...(withYear ? { year: 'numeric' } : {}),
      })
    : '—';

export const relativeTime = (iso: string) => {
  const diffMs = Date.now() - new Date(iso).getTime();
  const hours = Math.round(diffMs / 36e5);
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
};

export const sectionCard = 'bg-secondary dark:bg-dark-secondary p-6 sm:p-8 rounded-lg shadow-md';
export const sectionTitle = 'font-display text-3xl font-bold mb-2 text-accent dark:text-dark-accent text-center';
export const sectionSubtitle = 'text-base text-text/70 dark:text-dark-text/70 text-center mb-6';
