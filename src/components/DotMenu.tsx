import {AnimatePresence, motion} from 'motion/react';
import {ArrowLeft, Check, Copy, FileText, Github, Linkedin, Mail} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {usePortfolioContent} from '../context/PortfolioContext';
import {copyTextToClipboard} from '../lib/clipboard';
import {safeHref} from '../lib/safeUrl';
import {openEmailModal} from './EmailModal';
import {ThemeToggle} from './ThemeToggle';

interface DotMenuProps {
  onOpenResume: () => void;
}

export function DotMenu({onOpenResume}: DotMenuProps) {
  const [open, setOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const {settings} = usePortfolioContent();
  const githubHref = safeHref(settings?.githubUrl);
  const linkedinHref = safeHref(settings?.linkedinUrl);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const handleCopyEmail = async () => {
    if (!settings?.email) return;
    const ok = await copyTextToClipboard(settings.email);
    if (ok) {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } else {
      setOpen(false);
      openEmailModal();
    }
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={open ? 'Close navigation and links menu' : 'Open navigation and links menu'}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-surface-elevated/70 text-ink transition-colors hover:border-ink/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span className="flex items-center justify-center gap-1" aria-hidden="true">
          <motion.span
            animate={open ? {y: -2, scale: 0.85} : {y: 0, scale: 1}}
            transition={{duration: 0.18}}
            className="h-1 w-1 rounded-full bg-current"
          />
          <motion.span
            animate={open ? {scale: 1.25} : {scale: 1}}
            transition={{duration: 0.18}}
            className="h-1 w-1 rounded-full bg-current"
          />
          <motion.span
            animate={open ? {y: 2, scale: 0.85} : {y: 0, scale: 1}}
            transition={{duration: 0.18}}
            className="h-1 w-1 rounded-full bg-current"
          />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{opacity: 0, y: 8, scale: 0.97}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 6, scale: 0.97}}
            transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
            className="absolute right-0 mt-3 w-[min(18rem,calc(100vw-2rem))] origin-top-right rounded-2xl border border-hairline bg-surface p-3 shadow-xl backdrop-blur-xl z-50"
          >
            {/* Menu Back / Close Header */}
            <div className="mb-2.5 flex items-center justify-between border-b border-hairline pb-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-ink-muted hover:bg-surface-elevated hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back</span>
              </button>
              <span className="text-xs font-medium text-ink-subtle pr-1">
                Menu
              </span>
            </div>

            {/* Mobile route navigation */}
            <div className="mb-3 border-b border-hairline pb-3 md:hidden">
              <p className="px-2 pb-1.5 text-xs font-medium text-ink-subtle">Navigation</p>
              <div className="flex flex-col gap-0.5">
                {[
                  {to: '/', label: 'Home'},
                  {to: '/about', label: 'About'},
                  {to: '/projects', label: 'Projects'},
                ].map((item) => {
                  const active =
                    item.to === '/'
                      ? location.pathname === '/'
                      : location.pathname.startsWith(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      onClick={() => {
                        setOpen(false);
                        if (active) {
                          window.scrollTo({top: 0, behavior: 'smooth'});
                        }
                      }}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-surface-elevated text-ink'
                          : 'text-ink-muted hover:bg-surface-elevated/60 hover:text-ink'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && <span className="text-xs text-accent">Active</span>}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* External links & contact */}
            <div className="mb-3 border-b border-hairline pb-3">
              <p className="px-2 pb-1.5 text-xs font-medium text-ink-subtle">Connect</p>
              <div className="flex flex-col gap-0.5">
                {githubHref && (
                  <a
                    href={githubHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm text-ink-muted transition-colors hover:bg-surface-elevated/70 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span className="flex items-center gap-2.5">
                      <Github className="h-4 w-4" aria-hidden="true" />
                      <span>GitHub</span>
                    </span>
                    <span className="text-xs text-ink-subtle">↗</span>
                  </a>
                )}
                {linkedinHref && (
                  <a
                    href={linkedinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm text-ink-muted transition-colors hover:bg-surface-elevated/70 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span className="flex items-center gap-2.5">
                      <Linkedin className="h-4 w-4" aria-hidden="true" />
                      <span>LinkedIn</span>
                    </span>
                    <span className="text-xs text-ink-subtle">↗</span>
                  </a>
                )}
                {settings?.email && (
                  <div className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm text-ink-muted hover:bg-surface-elevated/70">
                    <a
                      href={`mailto:${settings.email}`}
                      role="menuitem"
                      onClick={(e) => {
                        e.preventDefault();
                        setOpen(false);
                        openEmailModal();
                      }}
                      className="flex flex-1 items-center gap-2.5 py-0.5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                    >
                      <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">Email</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-ink-subtle hover:bg-surface hover:text-ink transition-colors"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3 w-3 text-accent" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onOpenResume();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-ink-muted transition-colors hover:bg-surface-elevated/70 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span className="flex items-center gap-2.5">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span>Resume</span>
                  </span>
                  <span className="text-xs text-ink-subtle">View</span>
                </button>
              </div>
            </div>

            {/* Appearance selector */}
            <div>
              <p className="px-2 pb-1.5 text-xs font-medium text-ink-subtle">Appearance</p>
              <ThemeToggle variant="segmented" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
