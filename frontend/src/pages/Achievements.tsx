import React from 'react';
import { Link } from 'react-router-dom';
import useWebGLScene from '../hooks/useWebGLScene';

const loadScene = async () => (await import('../components/sections/renderConstruction')).renderConstruction;

export default function Achievements() {
  const { canvas, live } = useWebGLScene(loadScene);
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      <section className="achievement-card overflow-hidden rounded-3xl border border-slate-300 bg-secondary text-center shadow-lg dark:border-slate-600 dark:bg-dark-secondary">
        <div className="relative isolate bg-gradient-to-b from-blue-100 to-transparent dark:from-slate-800">
          <div aria-hidden="true" className="blueprint-grid absolute inset-0 text-blue-700 dark:text-blue-200" />
          <div className="relative mx-auto aspect-[3/2] w-full max-w-md" role="img" aria-label="A construction crane lowering a gold trophy onto a podium">
            <div className="absolute bottom-[7%] left-[16%] h-[12%] w-[68%] rounded-full bg-slate-950/30 blur-md" />
            <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 h-full w-full ${live ? '' : 'invisible'}`} />
            {!live && <img alt="" className="absolute inset-0 w-full" src="static/img/achievements.webp" />}
          </div>
        </div>
        <div className="px-4 pb-8 sm:pb-10">
          <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-900 dark:bg-amber-900 dark:text-amber-100">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-500" />
            Coming soon
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold text-accent dark:text-dark-accent">Achievements</h1>
          <p className="mx-auto mt-3 max-w-sm sm:text-lg">I’m putting together a collection of my milestones and awards.</p>
          <Link to="/projects" className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-6 py-2 font-semibold text-white hover:bg-accent-hover dark:bg-dark-accent dark:text-gray-900 dark:hover:bg-dark-accent-hover">
            Explore projects <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
