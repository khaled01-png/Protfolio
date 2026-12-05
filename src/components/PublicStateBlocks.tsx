import {AlertTriangle, FolderOpen, RefreshCw} from 'lucide-react';
import type {ReactNode} from 'react';

interface PublicErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function PublicErrorState({
  title = 'Unable to load content',
  message,
  onRetry,
}: PublicErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-500/30 bg-surface p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3.5">
        <AlertTriangle className="h-5 w-5 shrink-0 text-red-500 mt-0.5" aria-hidden="true" />
        <div>
          <h3 className="font-display text-base font-semibold text-ink">{title}</h3>
          <p className="mt-1 text-sm text-ink-muted">{message}</p>
        </div>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-elevated px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-ink/25 self-start sm:self-auto shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}

interface PublicEmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function PublicEmptyState({title, description, action}: PublicEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-hairline bg-surface p-10 sm:p-12 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface-elevated text-ink-subtle">
        <FolderOpen className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
        {description}
      </p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
