import React from 'react';

const focusAreas = [
  'Backend & APIs',
  'Systems programming',
  'Networking',
  'AI / RAG platforms',
  'Linux & DevOps',
];

const highlights = [
  {
    name: 'SocketCast',
    stack: 'C++17 · epoll · H.264',
    blurb: 'Reliable-UDP media transport with selective-repeat ARQ, Jacobson RTO and BBR-style rate control.',
    href: 'https://github.com/Ghosts6/SocketCast',
  },
  {
    name: 'KerniX',
    stack: 'C · NASM · QEMU',
    blurb: 'A 32-bit x86 kernel with paging, multitasking, scheduling and user-mode processes.',
    href: 'https://github.com/Ghosts6/KerniX',
  },
  {
    name: 'AI Agent Platform',
    stack: 'Django · Celery · Elasticsearch',
    blurb: 'Task-oriented AI agents for email, Excel and calendar, with a RAG pipeline behind them.',
    href: 'https://github.com/Ghosts6/ai-platform',
  },
  {
    name: 'RiseUp',
    stack: 'Java · Spring Boot · JavaFX',
    blurb: 'An alarm and reminder system that uses AI vision and escalation so you actually get up.',
    href: 'https://github.com/Ghosts6/RiseUp',
  },
];

const AboutSection: React.FC = () => {
  return (
    <div className="p-6 sm:p-8">
      <h3 className="font-display text-2xl font-bold mb-4 text-accent dark:text-dark-accent border-b border-accent dark:border-dark-accent pb-2">
        About Me
      </h3>

      <div className="max-w-3xl space-y-5 text-lg leading-relaxed">
        <p>
          I'm a backend developer in Toronto. I currently work as a Programmer Assistant on York
          University's UIT Learning Technology Services team, building AI-driven backend services
          with Python, TypeScript, FastAPI and RAGFlow.
        </p>
        <p>
          On the web side I build APIs and platforms with Django, Django REST Framework and
          FastAPI, on top of PostgreSQL, Redis and Elasticsearch, with Celery for background jobs
          and Docker and Kubernetes for deployment. I also write a lot of C and C++ further down
          the stack: network protocols, an operating system kernel, and cross-platform monitoring
          tools.
        </p>
        <p>
          Before software I worked in IT and networking, supporting servers, firewalls and Cisco
          infrastructure and automating Cisco DNA Center. That background shapes how I build: I
          care about performance, security, and what happens when things fail in production.
        </p>
      </div>

      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Focus areas">
        {focusAreas.map((area) => (
          <li
            key={area}
            className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-sm font-medium text-accent dark:border-dark-accent/30 dark:bg-dark-accent/10 dark:text-dark-accent"
          >
            {area}
          </li>
        ))}
      </ul>

      <h4 className="font-display mt-8 mb-3 text-lg font-semibold">Recent work</h4>
      <ul className="grid gap-3 sm:grid-cols-2">
        {highlights.map((item) => (
          <li key={item.name}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group block h-full rounded-lg border border-gray-200 bg-primary/50 p-4 transition-colors hover:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:border-gray-600 dark:bg-dark-primary/40 dark:hover:border-dark-accent"
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-semibold text-accent group-hover:underline dark:text-dark-accent">
                  {item.name}
                </span>
                <span className="text-xs text-text/60 dark:text-dark-text/60">{item.stack}</span>
              </span>
              <span className="mt-1 block text-sm leading-relaxed">{item.blurb}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AboutSection;
