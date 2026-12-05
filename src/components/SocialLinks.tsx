import {ArrowUpRight, Check, Copy, FileText, Github, Linkedin, Mail} from 'lucide-react';
import {useState} from 'react';
import {usePortfolioContent} from '../context/PortfolioContext';
import {safeHref} from '../lib/safeUrl';

interface SocialLinksProps {
  onOpenResume?: () => void;
  layout?: 'row' | 'grid';
}

export function SocialLinks({onOpenResume, layout = 'row'}: SocialLinksProps) {
  const [copied, setCopied] = useState(false);
  const {settings, settingsLoading} = usePortfolioContent();

  const githubHref = safeHref(settings?.githubUrl);
  const linkedinHref = safeHref(settings?.linkedinUrl);

  if (settingsLoading && !settings) {
    return (
      <div className="h-12 w-full rounded-xl border border-hairline bg-surface animate-pulse" />
    );
  }

  const copyEmail = async () => {
    if (!settings?.email) return;
    try {
      await navigator.clipboard.writeText(settings.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${settings.email}`;
    }
  };

  if (layout === 'grid') {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {githubHref && (
          <a
            href={githubHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between rounded-xl border border-hairline bg-surface p-4 transition-colors hover:border-ink/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-ink">
              <Github className="h-4 w-4 text-ink-muted group-hover:text-ink" aria-hidden="true" />
              <span>GitHub</span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-ink-subtle group-hover:text-ink" aria-hidden="true" />
          </a>
        )}

        {linkedinHref && (
          <a
            href={linkedinHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between rounded-xl border border-hairline bg-surface p-4 transition-colors hover:border-ink/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-ink">
              <Linkedin className="h-4 w-4 text-ink-muted group-hover:text-ink" aria-hidden="true" />
              <span>LinkedIn</span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-ink-subtle group-hover:text-ink" aria-hidden="true" />
          </a>
        )}

        {settings?.email && (
          <button
            type="button"
            onClick={copyEmail}
            className="group flex items-center justify-between rounded-xl border border-hairline bg-surface p-4 text-left transition-colors hover:border-ink/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-ink min-w-0">
              <Mail className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-ink" aria-hidden="true" />
              <span className="truncate">{copied ? 'Email Copied' : 'Email'}</span>
            </span>
            {copied ? (
              <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 shrink-0 text-ink-subtle group-hover:text-ink" aria-hidden="true" />
            )}
          </button>
        )}

        {onOpenResume && (
          <button
            type="button"
            onClick={onOpenResume}
            className="group flex items-center justify-between rounded-xl border border-hairline bg-surface p-4 text-left transition-colors hover:border-ink/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-ink">
              <FileText className="h-4 w-4 text-ink-muted group-hover:text-ink" aria-hidden="true" />
              <span>Resume</span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-ink-subtle group-hover:text-ink" aria-hidden="true" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
      {githubHref && (
        <a
          href={githubHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
        >
          <Github className="h-4 w-4" aria-hidden="true" />
          <span>GitHub</span>
        </a>
      )}
      {linkedinHref && (
        <a
          href={linkedinHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
        >
          <Linkedin className="h-4 w-4" aria-hidden="true" />
          <span>LinkedIn</span>
        </a>
      )}
      {settings?.email && (
        <a
          href={`mailto:${settings.email}`}
          className="inline-flex items-center gap-1.5 text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          <span>Email</span>
        </a>
      )}
      {onOpenResume && (
        <button
          type="button"
          onClick={onOpenResume}
          className="inline-flex items-center gap-1.5 text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          <span>Resume</span>
        </button>
      )}
    </div>
  );
}
