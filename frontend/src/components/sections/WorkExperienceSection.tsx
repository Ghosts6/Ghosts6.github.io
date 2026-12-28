import React from 'react';

const roles = [
  {
    "role": "Programmer Assistant",
    "organization": "York University – UIT LTS Team",
    "period": "Aug 2025 – Present",
    "details": [
      "Developing AI-driven backend systems using Python, TypeScript, FastAPI, and frameworks such as CRIA and RAGFlow.",
      "Collaborating with the Learning Technology Services team to integrate machine learning workflows into university applications.",
      "Supporting the design of scalable, secure backend services to improve data processing and automation."
    ]
  },
  {
    "role": "Network Service Assistant",
    "organization": "York University – UIT Network Team",
    "period": "May – Aug 2025",
    "details": [
      "Contributed to automation initiatives by writing backend scripts to extract and process data from Cisco DNA Center (DNAC).",
      "Assisted in server room surveys and infrastructure optimization projects, improving system documentation and monitoring.",
      "Supported the deployment and management of Cisco-based systems, gaining hands-on experience with enterprise network automation."
    ]
  },
  {
    "role": "Web Developer",
    "organization": "Gh Light · Tehran, Iran",
    "period": "Mar – May 2024",
    "details": [
      "Built and optimized a full-stack website (backend, frontend, database, SEO) within a 2-month timeline.",
      "Improved system performance and user experience through code optimization and efficient database design."
    ]
  },
  {
    "role": "IT Expert",
    "organization": "Arya Heavy Machinery · Tehran, Iran",
    "period": "Nov 2023 – Feb 2024",
    "details": [
      "Delivered enterprise IT support across servers, firewalls, and network infrastructure for 200+ employees."
    ]
  },
  {
    "role": "Qt Developer Trainee",
    "organization": "Tehran, Iran",
    "period": "Sep – Dec 2022",
    "details": [
      "Enhanced C++/C OOP and memory management skills while developing applications with the Qt framework.",
      "Designed and tested GUI components, gaining practical experience in software development lifecycles."
    ]
  }
];

const WorkExperienceSection: React.FC = () => (
  <section className="p-6 sm:p-8">
    <h2 className="font-display text-2xl font-bold mb-7 text-accent dark:text-dark-accent">Work Experience</h2>
    <ol className="ml-2">
      {roles.map(({ role, organization, period, details }, index) => (
        <li key={role} className="relative border-l-2 border-accent/30 dark:border-dark-accent/40 pl-6 sm:pl-8 pb-9 last:pb-0 last:border-transparent dark:last:border-transparent">
          <span aria-hidden="true" className={`absolute -left-2 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-accent dark:border-dark-accent ${index === 0
            ? 'bg-accent dark:bg-dark-accent ring-4 ring-accent/15 dark:ring-dark-accent/20'
            : 'bg-secondary dark:bg-dark-secondary'}`} />
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="text-xl font-semibold">{role}</h3>
            <span className="text-sm font-semibold text-accent dark:text-dark-accent">{period}</span>
          </div>
          <p className="mt-1 text-gray-600 dark:text-gray-300">{organization}</p>
          <ul className="mt-3 space-y-1.5 list-disc pl-5 leading-relaxed marker:text-accent dark:marker:text-dark-accent">
            {details.map(detail => <li key={detail}>{detail}</li>)}
          </ul>
        </li>
      ))}
    </ol>
  </section>
);

export default WorkExperienceSection;
