import React, { lazy, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import ContentBoundary from './components/common/ContentBoundary';
import Layout from './components/common/Layout';
import Home from './pages/Home';

const Achievements = lazy(() => import('./pages/Achievements'));
const Projects = lazy(() => import('./pages/Projects'));

function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <Layout>
      <ContentBoundary key={location.pathname} label={location.pathname === '/projects' ? 'projects' : 'this page'}>
        <Routes>
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="*" element={
            <div className="mx-auto max-w-lg rounded-xl bg-secondary dark:bg-dark-secondary p-8 text-center">
              <h1 className="text-3xl font-bold">Page not found</h1>
              <p className="mt-3">This link may be outdated.</p>
              <Link to="/" className="inline-flex min-h-[44px] items-center font-semibold underline">Back to home</Link>
            </div>
          } />
        </Routes>
      </ContentBoundary>
    </Layout>
  );
}

function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}

export default AppWrapper;
