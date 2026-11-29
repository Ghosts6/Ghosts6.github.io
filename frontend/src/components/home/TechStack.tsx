import React from 'react';

interface Tech {
  name: string;
  icon?: string;
}

interface TechGroup {
  title: string;
  items: Tech[];
}

const I = (file: string) => `static/icon/${file}`;

const techGroups: TechGroup[] = [
  {
    title: 'Languages',
    items: [
      { name: 'Python', icon: I('python.png') },
      { name: 'C', icon: I('c.png') },
      { name: 'C++', icon: I('c++.png') },
      { name: 'TypeScript', icon: I('ts.png') },
      { name: 'JavaScript', icon: I('javascript.png') },
      { name: 'Java', icon: I('Java.png') },
      { name: 'PHP', icon: I('PHP.png') },
      { name: 'SQL', icon: I('sql.png') },
      { name: 'Bash', icon: I('bash.png') },
    ],
  },
  {
    title: 'Backend & APIs',
    items: [
      { name: 'Django', icon: I('django.png') },
      { name: 'Django REST', icon: I('django_rest.png') },
      { name: 'FastAPI', icon: I('fastapi.png') },
      { name: 'Flask', icon: I('flask.png') },
      { name: 'Spring Boot', icon: I('spring-boot.svg') },
      { name: 'Celery', icon: I('celery.svg') },
      { name: 'Qt', icon: I('qt.png') },
    ],
  },
  {
    title: 'Data & Search',
    items: [
      { name: 'PostgreSQL', icon: I('postgresql.png') },
      { name: 'MySQL', icon: I('mysql.png') },
      { name: 'SQLite', icon: I('sqlite.png') },
      { name: 'MongoDB', icon: I('mongo.png') },
      { name: 'Redis', icon: I('Redis.png') },
      { name: 'Elasticsearch', icon: I('elasticsearch.png') },
      { name: 'Oracle', icon: I('Oracle.png') },
    ],
  },
  {
    title: 'AI',
    items: [
      { name: 'RAGFlow', icon: I('ragflow.svg') },
      { name: 'LLM agents', icon: I('llm-agent.svg') },
      { name: 'RAG pipelines', icon: I('rag.svg') },
    ],
  },
  {
    title: 'DevOps & Infrastructure',
    items: [
      { name: 'Docker', icon: I('docker.png') },
      { name: 'Kubernetes', icon: I('kubernetes.png') },
      { name: 'Linux', icon: I('linux.png') },
      { name: 'Nginx', icon: I('nginx.png') },
      { name: 'Apache', icon: I('apache.png') },
      { name: 'Git', icon: I('Git.png') },
      { name: 'CMake', icon: I('cmake.svg') },
      { name: 'Cisco networking', icon: I('cisco.svg') },
    ],
  },
  {
    title: 'Frontend',
    items: [
      { name: 'React', icon: I('React.png') },
      { name: 'Tailwind CSS', icon: I('Tailwind CSS.png') },
      { name: 'Bootstrap', icon: I('Bootstrap.png') },
      { name: 'HTML5', icon: I('html.png') },
      { name: 'CSS3', icon: I('css.png') },
    ],
  },
  {
    title: 'Testing & Tools',
    items: [
      { name: 'pytest', icon: I('pytest.png') },
      { name: 'Jest', icon: I('jest.png') },
      { name: 'Postman', icon: I('Postman.png') },
    ],
  },
];

const monogram = (name: string) => {
  const words = name.split(/\s+/);
  if (words.length === 1) return name.slice(0, 2).replace(/^./, (c) => c.toUpperCase());
  return words.map((w) => w[0]).join('').slice(0, 2).toUpperCase();
};

const TechStack: React.FC = () => {
  return (
    <div className="space-y-6">
      {techGroups.map((group) => (
        <section key={group.title} aria-labelledby={`tech-${group.title}`}>
          <h4
            id={`tech-${group.title}`}
            className="mb-3 text-sm font-semibold uppercase tracking-wide text-text/70 dark:text-dark-text/70"
          >
            {group.title}
          </h4>
          <ul className="flex flex-wrap gap-1">
            {group.items.map((tech) => (
              <li
                key={tech.name}
                className="flex w-24 flex-col items-center gap-1.5 rounded-lg p-2 text-center transition-colors hover:bg-primary/60 dark:hover:bg-dark-primary/50"
              >
                {/* Light tile behind icons so dark logos stay visible in dark mode */}
                <span className="flex h-12 w-12 items-center justify-center rounded-lg dark:bg-gray-100 dark:p-1.5">
                  {tech.icon ? (
                    <img src={tech.icon} alt="" loading="lazy" className="h-full w-full object-contain" />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-full w-full items-center justify-center rounded-md bg-accent/15 font-display text-sm font-bold text-accent dark:bg-transparent dark:text-accent-hover"
                    >
                      {monogram(tech.name)}
                    </span>
                  )}
                </span>
                <span className="text-sm leading-tight text-text dark:text-dark-text">{tech.name}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

export default TechStack;
