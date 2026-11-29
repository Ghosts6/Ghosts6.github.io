import React, { useState } from 'react';
import { memes, MEME_FALLBACK } from '../../data/meme';

const randomIndex = (exclude?: number) => {
  if (memes.length < 2) return 0;
  let next = exclude ?? -1;
  while (next === exclude || next < 0) {
    next = Math.floor(Math.random() * memes.length);
  }
  return next;
};

const MemeGenerator: React.FC = () => {
  const [index, setIndex] = useState(() => randomIndex());
  const [failed, setFailed] = useState(false);
  const meme = memes[index];

  const showAnother = () => {
    setFailed(false);
    setIndex((current) => randomIndex(current));
  };

  return (
    <div className="mt-16">
      <div className="bg-secondary dark:bg-dark-secondary p-8 rounded-lg shadow-md text-center">
        <h2 className="font-display text-3xl font-bold mb-4 text-accent dark:text-dark-accent">
          Random Dev Meme
        </h2>
        <div className="flex min-h-[240px] items-center justify-center">
          <img
            key={meme.src}
            src={failed ? MEME_FALLBACK : meme.src}
            alt={meme.alt}
            loading="lazy"
            onError={() => setFailed(true)}
            width={800}
            height={800}
            className="aspect-square w-full max-w-[420px] rounded-lg object-cover shadow-md animate-quiz-rise"
          />
        </div>
        <button
          type="button"
          onClick={showAnother}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 font-bold text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <span aria-hidden="true">🎲</span> Show another
        </button>
      </div>
    </div>
  );
};

export default MemeGenerator;
