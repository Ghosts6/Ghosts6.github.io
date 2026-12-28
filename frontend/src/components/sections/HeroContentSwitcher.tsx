import React, { useState } from 'react';
import Workstation from './Workstation';
import AboutSection from './AboutSection';
import EducationSection from './EducationSection';
import WorkExperienceSection from './WorkExperienceSection';
import TechStack from '../../components/home/TechStack';

const sections = ['about', 'education', 'experience', 'skills'] as const;
type SectionKey = typeof sections[number];

const HeroContentSwitcher: React.FC = () => {
  const [activeSection, setActiveSection] = useState<SectionKey>('about');

  const handleTabKey = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = sections.length;
    let next: number;
    switch (event.key) {
      case 'Home': next = 0; break;
      case 'End': next = count - 1; break;
      case 'ArrowLeft': next = (index + count - 1) % count; break;
      case 'ArrowRight': next = (index + 1) % count; break;
      default: return;
    }
    event.preventDefault();
    setActiveSection(sections[next]);
    document.getElementById(`profile-${sections[next]}`)?.focus();
  };

  const renderSectionContent = (section: SectionKey) => {
    switch (section) {
      case 'about': return <AboutSection />;
      case 'education': return <EducationSection />;
      case 'experience': return <WorkExperienceSection />;
      case 'skills': return (
        <div className="p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold mb-6 text-accent dark:text-dark-accent border-b border-accent dark:border-dark-accent pb-2">
            🛠️ Skills & Technologies
          </h2>
          <TechStack />
        </div>
      );
      default: return <AboutSection />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 pt-10 md:pt-14 pb-16">
      <div className="grid md:grid-cols-2 items-center gap-6 mb-10">
        <div className="text-center md:text-left">
          <h1 className="intro-name font-display text-4xl lg:text-6xl font-bold text-accent dark:text-dark-accent tracking-tight">
            <span>I’m</span>{' '}<span>Kiarash</span>{' '}<span>Bashokian</span>
          </h1>

          <p className="intro-role mt-4 text-lg md:text-xl text-text dark:text-dark-text max-w-sm mx-auto md:mx-0">
            Backend developer building scalable web systems in Toronto.
          </p>
        </div>
        <Workstation />
      </div>

      <div className="max-w-5xl mx-auto bg-secondary dark:bg-dark-secondary rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
        <div role="tablist" aria-label="About me" className="grid grid-cols-2 md:grid-cols-4 overflow-hidden rounded-t-lg border-b border-gray-300 dark:border-gray-600">
          {sections.map((section, index) => {
            const active = section === activeSection;
            return (
              <button
                key={section}
                id={`profile-${section}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="profile-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveSection(section)}
                onKeyDown={(event) => handleTabKey(event, index)}
                className={`min-h-[44px] px-2 py-3 text-lg font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 ${active
                  ? 'bg-accent/10 text-accent dark:bg-dark-accent/10 dark:text-dark-accent shadow-[inset_0_-3px_currentColor]'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
              >
                {section[0].toUpperCase() + section.slice(1)}
              </button>
            );
          })}
        </div>
        <div id="profile-panel" role="tabpanel" aria-labelledby={`profile-${activeSection}`} tabIndex={0}>
          {renderSectionContent(activeSection)}
        </div>
      </div>
    </div>
  );
};

export default HeroContentSwitcher;
