import React, { useEffect, useState } from 'react';

const SHOW_AFTER_PX = 300;

const ScrollToTopButton: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setIsVisible(window.scrollY > SHOW_AFTER_PX);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll to top"
      tabIndex={isVisible ? 0 : -1}
      aria-hidden={!isVisible}
      className={`fixed bottom-8 right-8 z-50 rounded-lg p-3 cursor-pointer text-white shadow-lg
                  bg-gradient-to-tr from-accent to-accent-hover
                  hover:from-accent-hover hover:to-accent hover:shadow-xl active:scale-95
                  dark:from-dark-accent dark:to-dark-accent-hover
                  dark:hover:from-dark-accent-hover dark:hover:to-dark-accent
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-accent
                  transition-all duration-300 ease-in-out
                  ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
    >
      <img
        src="/static/icon/upArrow.svg"
        alt=""
        className="w-6 h-6 mx-auto animate-bounce-up hover:animate-none"
      />
    </button>
  );
};

export default ScrollToTopButton;
