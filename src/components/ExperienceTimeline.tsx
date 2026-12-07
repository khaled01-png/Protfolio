import {motion, useReducedMotion} from 'motion/react';
import {usePortfolioContent} from '../context/PortfolioContext';
import {PublicEmptyState, PublicErrorState} from './PublicStateBlocks';

export function ExperienceTimeline() {
  const shouldReduceMotion = useReducedMotion();
  const {experience, experienceLoading, errors, refreshPortfolio} = usePortfolioContent();

  if (experienceLoading && experience.length === 0) {
    return (
      <div className="space-y-6">
        {[1, 2].map((n) => (
          <div
            key={n}
            className="h-44 rounded-2xl border border-hairline bg-surface animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (errors.experience && experience.length === 0) {
    return (
      <PublicErrorState
        title="Unable to load experience history"
        message={errors.experience}
        onRetry={refreshPortfolio}
      />
    );
  }

  if (experience.length === 0) {
    return (
      <PublicEmptyState
        title="No published experience entries"
        description="Experience records will appear here once published from the CMS."
      />
    );
  }

  return (
    <div className="space-y-6">
      {experience.map((item, idx) => (
        <motion.article
          key={item.id}
          initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 14}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.2}}
          transition={{duration: 0.4, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1]}}
          className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8"
        >
          <div className="flex flex-col gap-2 border-b border-hairline pb-4 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <h3 className="font-display text-lg sm:text-xl font-semibold text-ink">
                {item.role}
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                {item.organization}
                <span aria-hidden="true" className="mx-2 text-ink-subtle">
                  ·
                </span>
                <span>{item.location}</span>
              </p>
            </div>

            <span className="font-mono text-xs tabular-nums text-accent whitespace-nowrap shrink-0">
              {item.period}
            </span>
          </div>

          <p className="mt-4 text-sm sm:text-base leading-relaxed text-ink-muted">
            {item.summary}
          </p>

          {item.focus.length > 0 && (
            <div className="mt-5 border-t border-hairline pt-4">
              <p className="text-xs font-medium text-ink-subtle">Core Focus Areas</p>
              <p className="mt-2 font-sans text-xs sm:text-[13px] font-medium leading-relaxed text-ink-muted">
                {item.focus.map((area, i) => (
                  <span key={area}>
                    <span>{area}</span>
                    {i < item.focus.length - 1 && (
                      <span aria-hidden="true" className="mx-2 text-ink-subtle">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </p>
            </div>
          )}
        </motion.article>
      ))}
    </div>
  );
}
