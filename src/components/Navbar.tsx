import {ArrowLeft} from 'lucide-react';
import {AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll} from 'motion/react';
import {useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {usePortfolioContent} from '../context/PortfolioContext';
import {DotMenu} from './DotMenu';
import {ThemeToggle} from './ThemeToggle';

interface NavbarProps {
  onOpenResume: () => void;
}

const NAV_ITEMS = [
  {to: '/', label: 'Home'},
  {to: '/about', label: 'About'},
  {to: '/projects', label: 'Projects'},
];

export function Navbar({onOpenResume}: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const {about} = usePortfolioContent();
  const shouldReduceMotion = useReducedMotion();
  const {scrollY} = useScroll();
  const [scrolled, setScrolled] = useState(false);

  const isSubpage = location.pathname !== '/';

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const isPastTop = latest > 36;
    if (isPastTop !== scrolled) {
      setScrolled(isPastTop);
    }
  });

  const handleNavClick = (targetPath: string) => {
    const isCurrent =
      targetPath === '/'
        ? location.pathname === '/'
        : location.pathname.startsWith(targetPath);
    if (isCurrent) {
      window.scrollTo({
        top: 0,
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
    }
  };

  const handleBack = () => {
    if (window.history.state && typeof window.history.state.idx === 'number' && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-3 sm:px-4 pt-3 pb-2 md:pt-4 pointer-events-none no-print">
      <motion.div
        layout={false}
        animate={
          shouldReduceMotion
            ? undefined
            : {
                maxWidth: scrolled ? '56rem' : '72rem',
              }
        }
        transition={{duration: 0.35, ease: [0.16, 1, 0.3, 1]}}
        className={`pointer-events-auto mx-auto flex items-center justify-between gap-2 sm:gap-4 md:gap-8 rounded-full border backdrop-blur-xl transition-all duration-300 ${
          scrolled
            ? 'border-ink/15 bg-surface/90 px-3 sm:px-5 py-1.5 shadow-[0_14px_38px_-12px_rgba(0,0,0,0.55)]'
            : 'border-hairline bg-surface/75 px-3 sm:px-5 py-2 shadow-[0_10px_32px_-12px_rgba(0,0,0,0.35)]'
        }`}
      >
        {/* Zone 1: Back Arrow (on subpages) + Brand Wordmark */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <AnimatePresence initial={false}>
            {isSubpage && (
              <motion.button
                key="nav-back-btn"
                type="button"
                onClick={handleBack}
                initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, x: -6}}
                animate={{opacity: 1, x: 0}}
                exit={shouldReduceMotion ? {opacity: 0} : {opacity: 0, x: -6}}
                transition={{duration: 0.18}}
                aria-label="Go back"
                className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface-elevated/80 px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-ink/25 hover:text-ink whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back</span>
              </motion.button>
            )}
          </AnimatePresence>

          <Link
            to="/"
            onClick={() => handleNavClick('/')}
            className="font-display text-sm sm:text-base font-bold tracking-tight text-ink truncate max-w-[125px] sm:max-w-none shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md px-1"
          >
            {about?.shortBrand || 'KR'}
          </Link>
        </div>

        {/* Zone 2: Clean Typographic Route Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => handleNavClick(item.to)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm ${
                  active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-accent"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Compact Utility & Action Zone */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenResume}
            className="hidden sm:inline-flex items-center justify-center rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-canvas transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Resume
          </button>
          <ThemeToggle variant="compact" />
          <DotMenu onOpenResume={onOpenResume} />
        </div>
      </motion.div>
    </header>
  );
}
