import {AnimatePresence, MotionConfig} from 'motion/react';
import {lazy, Suspense, useEffect, useState} from 'react';
import {BrowserRouter, Navigate, Route, Routes, useLocation} from 'react-router-dom';
import {Footer} from './components/Footer';
import {Navbar} from './components/Navbar';
import {ResumeModal} from './components/ResumeModal';
import {ScrollProgress} from './components/ScrollProgress';
import {PortfolioProvider} from './context/PortfolioContext';
import {ThemeProvider} from './context/ThemeContext';
import {HomePage} from './pages/HomePage';

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({default: m.AboutPage})),
);
const ProjectsPage = lazy(() =>
  import('./pages/ProjectsPage').then((m) => ({default: m.ProjectsPage})),
);
const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({default: m.ProjectDetailPage})),
);
const AdminRouter = lazy(() =>
  import('./components/admin/AdminRouter').then((m) => ({default: m.AdminRouter})),
);

function ScrollToTop() {
  const {pathname, search} = useLocation();

  useEffect(() => {
    if (!search.includes('highlight=')) {
      window.scrollTo({top: 0, behavior: 'auto'});
    }
  }, [pathname, search]);

  return null;
}

function PageSuspenseFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-20 space-y-6 animate-pulse">
      <div className="h-10 w-64 rounded-xl bg-surface" />
      <div className="h-5 w-96 max-w-full rounded-lg bg-surface" />
      <div className="h-64 w-full rounded-2xl border border-hairline bg-surface" />
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const [resumeOpen, setResumeOpen] = useState(false);
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <>
        <ScrollToTop />
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-hairline border-t-accent" />
            </div>
          }
        >
          <Routes>
            <Route path="/admin/*" element={<AdminRouter />} />
          </Routes>
        </Suspense>
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-accent-ink"
      >
        Skip to main content
      </a>
      <ScrollProgress />
      <ScrollToTop />
      <Navbar onOpenResume={() => setResumeOpen(true)} />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-[68px] md:pt-[76px] focus:outline-none">
        <AnimatePresence mode="wait">
          <Suspense fallback={<PageSuspenseFallback />}>
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<HomePage onOpenResume={() => setResumeOpen(true)} />} />
              <Route
                path="/about"
                element={<AboutPage onOpenResume={() => setResumeOpen(true)} />}
              />
              <Route
                path="/projects"
                element={<ProjectsPage onOpenResume={() => setResumeOpen(true)} />}
              />
              <Route
                path="/projects/:slug"
                element={<ProjectDetailPage onOpenResume={() => setResumeOpen(true)} />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AnimatePresence>
      </main>

      <Footer onOpenResume={() => setResumeOpen(true)} />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PortfolioProvider>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </MotionConfig>
      </PortfolioProvider>
    </ThemeProvider>
  );
}
