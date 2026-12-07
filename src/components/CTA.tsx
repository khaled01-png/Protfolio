import {ArrowRight, FileText, Mail} from 'lucide-react';
import {Link} from 'react-router-dom';
import {usePortfolioContent} from '../context/PortfolioContext';
import {openEmailModal} from './EmailModal';

interface CTAProps {
  onOpenResume: () => void;
  title?: string;
  description?: string;
}

export function CTA({onOpenResume, title, description}: CTAProps) {
  const {settings, settingsLoading} = usePortfolioContent();

  if (settingsLoading && !title && !settings) {
    return (
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 md:py-24">
        <div className="h-48 rounded-2xl border border-hairline bg-surface animate-pulse" />
      </section>
    );
  }

  const displayTitle = title ?? settings?.ctaTitle;
  const displayDescription = description ?? settings?.ctaDescription;

  if (!displayTitle && !settings?.email) {
    return null;
  }

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 md:py-24">
      <div className="border-t border-hairline pt-10 sm:pt-12 md:pt-16">
        <div className="flex flex-col gap-6 sm:gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl min-w-0">
            {displayTitle && (
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-ink text-balance">
                {displayTitle}
              </h2>
            )}
            {displayDescription && (
              <p className="mt-3 sm:mt-4 text-sm sm:text-base leading-relaxed text-ink-muted">
                {displayDescription}
              </p>
            )}
            {settings?.email && (
              <a
                href={`mailto:${settings.email}`}
                onClick={(e) => {
                  e.preventDefault();
                  openEmailModal();
                }}
                className="mt-4 inline-flex max-w-full items-center gap-2 font-mono text-xs sm:text-sm text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded break-all"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{settings.email}</span>
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {settings?.email && (
              <a
                href={`mailto:${settings.email}`}
                onClick={(e) => {
                  e.preventDefault();
                  openEmailModal();
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-canvas transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Email Me</span>
              </a>
            )}

            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-hairline bg-surface px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-ink/30 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>View Resume</span>
            </button>

            <Link
              to="/projects"
              className="group inline-flex min-h-[44px] items-center gap-1.5 px-3 py-3 text-sm font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
            >
              <span>All Projects</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
