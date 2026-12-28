import React, { lazy } from 'react';
import ContentBoundary from '../components/common/ContentBoundary';
import HeroContentSwitcher from '../components/sections/HeroContentSwitcher';
import useSectionReveal from '../hooks/useSectionReveal';

const DevQuoteSection = lazy(() => import('../components/home/github/DevQuoteSection'));
const MemeGenerator = lazy(() => import('../components/home/MemeGenerator'));
const Socials = lazy(() => import('../components/home/Socials'));
const GitHubWidgets = lazy(() => import('../components/home/GitHubWidgets'));
const LeetCode = lazy(() => import('../components/home/LeetCode'));
const MiniGameSection = lazy(() => import('../components/home/MiniGameSection'));
const ProjectsSection = lazy(() => import('../components/home/ProjectsSection'));

const sectionRevealClass = (visible: boolean) =>
  `section-reveal ${visible ? 'section-reveal-visible' : ''}`;

type HomeSectionProps = {
  label: string;
  sectionRef: React.RefObject<HTMLDivElement>;
  shouldMount: boolean;
  isVisible: boolean;
  reserveHeightClass: string;
  children: React.ReactNode;
};

const HomeSection: React.FC<HomeSectionProps> = ({
  label,
  sectionRef,
  shouldMount,
  isVisible,
  reserveHeightClass,
  children,
}) => (
  <div
    ref={sectionRef}
    className={`py-8 ${sectionRevealClass(isVisible)} ${!shouldMount ? reserveHeightClass : ''}`}
  >
    {shouldMount ? (
      <ContentBoundary label={label} height={reserveHeightClass}>{children}</ContentBoundary>
    ) : null}
  </div>
);

const Home: React.FC = () => {
  const [heroRef, heroState] = useSectionReveal({ immediate: true });
  const [socialsRef, socialsState] = useSectionReveal();
  const [githubWidgetsRef, githubWidgetsState] = useSectionReveal({ loadRootMargin: '480px 0px' });
  const [leetCodeRef, leetCodeState] = useSectionReveal();
  const [extrasRef, extrasState] = useSectionReveal();
  const [miniGameRef, miniGameState] = useSectionReveal();
  const [projectsSectionRef, projectsSectionState] = useSectionReveal();

  return (
    <div className="text-text dark:text-dark-text">
      <div ref={heroRef} className={sectionRevealClass(heroState.isVisible)}>
        <HeroContentSwitcher />
      </div>

      <HomeSection label="GitHub activity" sectionRef={githubWidgetsRef} shouldMount={githubWidgetsState.shouldMount} isVisible={githubWidgetsState.isVisible} reserveHeightClass="min-h-[320px]">
        <GitHubWidgets />
      </HomeSection>

      <HomeSection label="LeetCode" sectionRef={leetCodeRef} shouldMount={leetCodeState.shouldMount} isVisible={leetCodeState.isVisible} reserveHeightClass="min-h-[220px]">
        <LeetCode />
      </HomeSection>

      <HomeSection label="social links" sectionRef={socialsRef} shouldMount={socialsState.shouldMount} isVisible={socialsState.isVisible} reserveHeightClass="min-h-[260px]">
        <Socials />
      </HomeSection>

      <HomeSection label="the quote and meme" sectionRef={extrasRef} shouldMount={extrasState.shouldMount} isVisible={extrasState.isVisible} reserveHeightClass="min-h-[600px]">
        <div className="max-w-5xl mx-auto px-4">
          <DevQuoteSection />
          <MemeGenerator />
        </div>
      </HomeSection>

      <HomeSection label="the quiz" sectionRef={miniGameRef} shouldMount={miniGameState.shouldMount} isVisible={miniGameState.isVisible} reserveHeightClass="min-h-[360px]">
        <MiniGameSection />
      </HomeSection>

      <HomeSection label="projects and résumé" sectionRef={projectsSectionRef} shouldMount={projectsSectionState.shouldMount} isVisible={projectsSectionState.isVisible} reserveHeightClass="min-h-[220px]">
        <ProjectsSection />
      </HomeSection>
    </div>
  );
};

export default Home;
