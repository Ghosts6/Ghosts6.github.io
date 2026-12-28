import React, { useRef, useState } from 'react';
import { projectsData, upcomingProject } from '../data/projectsData';
import EmptyProjects from '../components/projects/EmptyProjects';
import ProjectCard from '../components/projects/ProjectCard';

const filters = [
  ['All', 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
  ['Web', 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20 M12 2c-6 6-6 14 0 20 6-6 6-14 0-20'],
  ['Systems', 'M3 3h18v7H3z M3 14h18v7H3z M7 6.5h1 M7 17.5h1'],
  ['AI', 'M10 3Q10 12 2 13Q10 14 10 22Q11 14 18 13Q11 12 10 3Z M19 2v6 M16 5h6'],
  ['Extensions', 'M3 4h6a3 3 0 0 1 6 0h5v6a3 3 0 0 1 0 6v5h-6a3 3 0 0 0-6 0H3v-6a3 3 0 0 0 0-6Z'],
  ['Tools', 'M3 5h18v14H3z M7 9l3 3-3 3 M13 15h4'],
];

const Projects: React.FC = () => {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const search = query.trim().toLowerCase();
  const matches = projectsData.filter(project =>
    [project.title, ...project.tech].some(value => value.toLowerCase().includes(search))
  );

  const projects = matches.filter(project => category === 'All' || category === project.category);

  function resetFilters(keepQuery: boolean) {
    setCategory('All');
    if (!keepQuery) setQuery('');
    searchInput.current?.focus();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-9 text-text dark:text-dark-text">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-accent dark:text-dark-accent">
          My Projects
        </h1>
        <p role="status" className="rounded-full px-3 py-1 bg-secondary dark:bg-dark-secondary text-sm font-semibold tabular-nums">
          {projects.length === projectsData.length ? `${projectsData.length} projects` : `${projects.length} of ${projectsData.length}`}
        </p>
      </div>
      <div className="mb-6 flex flex-col-reverse lg:flex-row lg:items-center gap-3 rounded-2xl bg-secondary dark:bg-dark-secondary shadow-sm p-2.5">
        <div role="group" aria-label="Project category" className="grid grid-cols-3 sm:flex sm:justify-between lg:grow gap-1">
          {filters.map(([filter, icon]) => (
            <button key={filter} type="button" aria-pressed={category === filter}
              onClick={() => setCategory(filter)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 sm:gap-2 sm:px-3 rounded-xl text-sm font-semibold transition-colors aria-[pressed=false]:hover:bg-blue-100 dark:aria-[pressed=false]:hover:bg-slate-600 aria-pressed:bg-accent aria-pressed:text-white dark:aria-pressed:bg-dark-accent dark:aria-pressed:text-gray-900 focus-visible:outline-offset-2">
              <svg className="project-filter-icon h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={icon} /></svg>
              {filter}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 rounded-xl bg-slate-200/70 dark:bg-dark-primary px-3 focus-within:ring-2 focus-within:ring-accent dark:focus-within:ring-dark-accent">
          <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
          </svg>
          <input ref={searchInput} type="search" maxLength={50} value={query} onChange={event => setQuery(event.target.value)}
            aria-label="Search projects or technologies" placeholder="Search projects or tech"
            className="min-w-0 w-full lg:w-52 min-h-[44px] bg-transparent placeholder:text-slate-600 dark:placeholder:text-slate-300 outline-none" />
        </label>
      </div>
      {projects.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map(project => <ProjectCard key={project.title} {...project} />)}
          {category === 'All' && !search && <ProjectCard {...upcomingProject} />}
        </div>
      ) : (
        <EmptyProjects category={category} query={query.trim()} matchCount={matches.length} onReset={resetFilters} />
      )}
    </div>
  );
};

export default Projects;
