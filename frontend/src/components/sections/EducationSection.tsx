import React from 'react';

const subjects = [
  { title: 'Programming', skills: ['Java', 'C', 'Python', 'JavaScript', 'Bash', 'Assembly language'] },
  { title: 'Computer science', skills: ['Data structures', 'Software design', 'Operating systems'] },
  { title: 'Databases', skills: ['SQL', 'Microsoft SQL Server', 'MySQL'] },
];

const EducationSection: React.FC = () => (
  <section className="p-6 sm:p-8">
    <h2 className="font-display text-2xl font-bold mb-4 text-accent dark:text-dark-accent border-b border-accent dark:border-dark-accent pb-2">
      Education
    </h2>
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <h3 className="text-xl font-semibold">York University</h3>
      <span className="text-gray-600 dark:text-gray-300">Toronto, Ontario</span>
    </div>
    <p className="mt-1 text-lg">I’m pursuing a Bachelor of Computer Science with a focus on software.</p>

    <div className="mt-6 grid gap-5 sm:grid-cols-3">
      {subjects.map(({ title, skills }) => (
        <div key={title}>
          <h4 className="mb-2 font-semibold">{title}</h4>
          <ul className="flex flex-wrap gap-2">
            {skills.map(skill => (
              <li key={skill} className="rounded-lg bg-accent/10 px-2.5 py-1 text-sm font-medium text-accent dark:bg-dark-primary dark:text-dark-accent">
                {skill}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>

    <h3 className="mt-8 mb-3 text-xl font-semibold">Working in IT at York</h3>
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="border-l-2 border-accent dark:border-dark-accent pl-4">
        <h4 className="font-semibold">Programmer Assistant</h4>
        <p className="mt-1 leading-relaxed">
          I build backend services for York’s Learning Technology Services team, using Python and FastAPI to bring AI tools into university applications.
        </p>
      </div>
      <div className="border-l-2 border-accent dark:border-dark-accent pl-4">
        <h4 className="font-semibold">Network Service Assistant</h4>
        <p className="mt-1 leading-relaxed">
          I wrote scripts to collect and process data from Cisco DNA Center and helped the network team document campus server rooms.
        </p>
      </div>
    </div>

    <p className="mt-7 text-gray-600 dark:text-gray-300">
      <strong>Languages</strong> · English and Persian (professional proficiency)
    </p>
  </section>
);

export default EducationSection;
