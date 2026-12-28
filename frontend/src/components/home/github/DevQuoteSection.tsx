import React, { useState } from 'react';
import { devQuotes } from '../../../data/devQuotes';
import { sectionCard, sectionTitle } from './format';

const pick = (exclude?: number) => {
  let i = exclude ?? -1;
  while (i === exclude || i < 0) i = Math.floor(Math.random() * devQuotes.length);
  return i;
};

const DevQuoteSection: React.FC = () => {
  const [index, setIndex] = useState(() => pick());
  const quote = devQuotes[index];

  return (
    <div className={`${sectionCard} text-center`}>
      <h2 className={`${sectionTitle} mb-6`}>Random Dev Quote</h2>
      <figure key={index} className="mx-auto max-w-2xl animate-quiz-rise" aria-live="polite">
        <span aria-hidden="true" className="block font-display text-6xl leading-none text-accent/40 dark:text-dark-accent/40">
          “
        </span>
        <blockquote className="-mt-4 font-display text-xl leading-relaxed sm:text-2xl">{quote.text}</blockquote>
        <figcaption className="mt-4 text-base text-text/70 dark:text-dark-text/70">— {quote.author}</figcaption>
      </figure>
      <button
        type="button"
        onClick={() => setIndex((i) => pick(i))}
        className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-accent px-5 py-2 font-bold text-accent transition-colors hover:bg-accent hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 dark:border-dark-accent dark:text-dark-accent dark:hover:bg-dark-accent dark:hover:text-gray-900"
      >
        <span aria-hidden="true">↻</span> New quote
      </button>
    </div>
  );
};

export default DevQuoteSection;
