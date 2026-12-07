import {usePortfolioContent} from '../context/PortfolioContext';
import {PublicEmptyState, PublicErrorState} from './PublicStateBlocks';

export function AboutIntro() {
  const {about, aboutLoading, errors, refreshPortfolio} = usePortfolioContent();

  if (aboutLoading && !about) {
    return (
      <section className="space-y-8">
        <div className="space-y-4 max-w-3xl">
          <div className="h-4 w-40 rounded bg-surface animate-pulse" />
          <div className="h-12 w-3/4 rounded-xl bg-surface animate-pulse" />
          <div className="h-5 w-1/2 rounded-lg bg-surface animate-pulse" />
          <div className="h-24 w-full rounded-xl bg-surface animate-pulse" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 pt-4 border-t border-hairline">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-surface animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (errors.about && !about) {
    return (
      <PublicErrorState
        title="Unable to load About profile"
        message={errors.about}
        onRetry={refreshPortfolio}
      />
    );
  }

  if (!about) {
    return (
      <PublicEmptyState
        title="About Profile Unpublished"
        description="This profile section is currently unavailable or set to draft in the CMS."
      />
    );
  }

  return (
    <section className="space-y-10">
      <div className="max-w-4xl min-w-0">
        <p className="font-mono text-xs tracking-wide text-accent">Identity &amp; Background</p>
        <h1 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.85rem)] font-bold leading-[1.06] tracking-[-0.02em] text-ink text-balance break-words">
          {about.fullName}
        </h1>
        <p className="mt-3 text-base sm:text-lg font-medium text-ink-muted">
          {about.headlineRole}
        </p>
        <p className="mt-5 sm:mt-6 text-sm sm:text-lg leading-relaxed text-ink">
          {about.supportingLine} {about.intro}
        </p>
      </div>

      {about.journey.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:gap-8 border-t border-hairline pt-8 md:grid-cols-3">
          {about.journey.map((entry) => (
            <div key={entry.heading} className="space-y-2">
              <h2 className="font-display text-base font-semibold text-ink">
                {entry.heading}
              </h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                {entry.body}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
