import React from 'react';
import Header from './Header';
import Footer from './Footer';
import ScrollToTopButton from './ScrollToTopButton';
import ParticlesBackground from './ParticlesBackground';
import { ThemeContext, useThemeState } from '../../hooks/useDarkMode';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const theme = useThemeState();
  return (
    <div className="relative flex flex-col min-h-screen font-sans">
      <ThemeContext.Provider value={theme}>
        <ParticlesBackground />
        <Header />
      </ThemeContext.Provider>
      <main className="flex-grow text-text dark:text-dark-text">{children}</main>
      <Footer />
      <ScrollToTopButton />
    </div>
  );
};

export default Layout;
