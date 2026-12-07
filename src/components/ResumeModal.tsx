import {AnimatePresence, motion} from 'motion/react';
import {ArrowLeft, ExternalLink, Printer, X} from 'lucide-react';
import {useEffect} from 'react';
import {usePortfolioContent} from '../context/PortfolioContext';
import {safeHref} from '../lib/safeUrl';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({open, onClose}: ResumeModalProps) {
  const {about, experience, projects, skillGroups, settings, loading} =
    usePortfolioContent();
  const resumeHref = safeHref(settings?.resumeUrl);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.2}}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{opacity: 0, y: 14, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 10, scale: 0.98}}
            transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-hairline bg-surface p-4 sm:p-8 shadow-2xl"
          >
            {/* Header actions */}
            <div className="flex flex-col gap-4 border-b border-hairline pb-5 sm:flex-row sm:items-start sm:justify-between no-print">
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-elevated px-3 py-1 text-xs font-medium text-ink-muted hover:border-ink/25 hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back</span>
                </button>
                <div>
                  <h2
                    id="resume-modal-title"
                    className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-ink"
                  >
                    {about?.fullName || settings?.siteTitle || 'Resume'}
                  </h2>
                  {about?.headlineRole && (
                    <p className="mt-1 text-sm text-ink-muted">{about.headlineRole}</p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {resumeHref && (
                  <a
                    href={resumeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-elevated px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-ink/30 whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open PDF</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-elevated px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-ink/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-surface-elevated text-ink-muted hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {loading && !about && projects.length === 0 ? (
              <div className="mt-6 space-y-4">
                <div className="h-16 rounded-xl bg-surface-elevated animate-pulse" />
                <div className="h-28 rounded-xl bg-surface-elevated animate-pulse" />
              </div>
            ) : (
              <div className="mt-6 space-y-6 text-sm">
                {about && (
                  <section>
                    <h3 className="font-display text-xs font-semibold tracking-wide text-accent">
                      Summary
                    </h3>
                    <p className="mt-2 leading-relaxed text-ink-muted">
                      {about.supportingLine} {about.intro}
                    </p>
                  </section>
                )}

                {experience.length > 0 && (
                  <section>
                    <h3 className="font-display text-xs font-semibold tracking-wide text-accent">
                      Experience
                    </h3>
                    <div className="mt-3 space-y-4">
                      {experience.map((item) => (
                        <div key={item.id} className="border-t border-hairline pt-3">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="font-medium text-ink">{item.role}</p>
                            <p className="font-mono text-xs tabular-nums text-ink-subtle">
                              {item.period}
                            </p>
                          </div>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {item.organization} · {item.location}
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                            {item.focus.join(' · ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {projects.length > 0 && (
                  <section>
                    <h3 className="font-display text-xs font-semibold tracking-wide text-accent">
                      Selected Projects
                    </h3>
                    <div className="mt-3 space-y-3">
                      {projects.map((project) => (
                        <div key={project.id} className="border-t border-hairline pt-3">
                          <p className="font-medium text-ink">{project.title}</p>
                          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                            {project.description}
                          </p>
                          <p className="mt-1.5 text-xs font-medium text-ink-subtle">
                            {project.technologies.join(' · ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {skillGroups.length > 0 && (
                  <section>
                    <h3 className="font-display text-xs font-semibold tracking-wide text-accent">
                      Technical Stack
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {skillGroups.map((group) => (
                        <div key={group.id} className="border-t border-hairline pt-2.5">
                          <p className="text-xs font-medium text-ink">{group.title}</p>
                          <p className="mt-1 text-xs text-ink-muted">
                            {group.items.join(' · ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
