import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {useEffect, useState} from 'react';
import {usePortfolioContent} from '../context/PortfolioContext';
import {PublicEmptyState, PublicErrorState} from './PublicStateBlocks';

export function SkillGroups() {
  const {skillGroups, skillsLoading, errors, refreshPortfolio} = usePortfolioContent();
  const [selectedId, setSelectedId] = useState<string>('');
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (skillGroups.length > 0 && !skillGroups.some((g) => g.id === selectedId)) {
      setSelectedId(skillGroups[0].id);
    }
  }, [skillGroups, selectedId]);

  if (skillsLoading && skillGroups.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-14 rounded-xl border border-hairline bg-surface animate-pulse"
            />
          ))}
        </div>
        <div className="lg:col-span-7 h-72 rounded-2xl border border-hairline bg-surface animate-pulse" />
      </div>
    );
  }

  if (errors.skills && skillGroups.length === 0) {
    return (
      <PublicErrorState
        title="Unable to load technical stack"
        message={errors.skills}
        onRetry={refreshPortfolio}
      />
    );
  }

  const activeGroup = skillGroups.find((g) => g.id === selectedId) ?? skillGroups[0];

  if (!activeGroup) {
    return (
      <PublicEmptyState
        title="No published skill categories"
        description="Technical skill groups will appear here once published."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Category Selector Column */}
      <div
        role="tablist"
        aria-label="Technical skill categories"
        className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-col gap-2"
      >
        {skillGroups.map((group, idx) => {
          const active = group.id === activeGroup.id;
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(group.id)}
              className={`relative flex min-h-[44px] min-w-0 items-center justify-between gap-2 overflow-hidden rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                active
                  ? 'border-accent/60 bg-surface text-ink'
                  : 'border-hairline bg-surface/50 text-ink-muted hover:border-ink/25 hover:text-ink'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="skill-layer-indicator"
                  transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
                  className="absolute inset-0 bg-accent/6 pointer-events-none"
                />
              )}
              <span className="relative z-10 flex min-w-0 items-baseline gap-2.5">
                <span
                  className={`font-mono text-xs tabular-nums shrink-0 ${
                    active ? 'text-accent font-semibold' : 'text-ink-subtle'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-display text-sm sm:text-base font-medium truncate">
                  {group.title}
                </span>
              </span>
              <span className="relative z-10 font-mono text-xs tabular-nums text-ink-subtle shrink-0">
                {group.items.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Interactive Category Inspection Panel */}
      <div className="lg:col-span-7 min-w-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeGroup.id}
            initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 10}}
            animate={{opacity: 1, y: 0}}
            exit={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: -6}}
            transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            className="flex h-full flex-col justify-between rounded-2xl border border-hairline bg-surface p-5 sm:p-8"
          >
            <div>
              <p className="font-mono text-xs text-accent">Engineering Layer</p>
              <h3 className="mt-2 font-display text-xl sm:text-3xl font-bold tracking-tight text-ink">
                {activeGroup.title}
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-ink-muted">
                {activeGroup.summary}
              </p>
            </div>

            <div className="mt-6 sm:mt-8 border-t border-hairline pt-5 sm:pt-6">
              <p className="text-xs font-medium text-ink-subtle">Technologies &amp; Capabilities</p>
              {activeGroup.items.length === 0 ? (
                <p className="mt-3 text-xs text-ink-subtle">
                  No published skills listed in this category yet.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                  {activeGroup.items.map((skill, idx) => (
                    <motion.div
                      key={skill}
                      initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 6}}
                      animate={{opacity: 1, y: 0}}
                      transition={{duration: 0.2, delay: idx * 0.025}}
                      className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-hairline bg-surface-elevated/60 px-3.5 py-2.5 transition-colors hover:border-accent/40"
                    >
                      <span className="text-sm font-medium text-ink truncate">{skill}</span>
                      <span className="font-mono text-[11px] tabular-nums text-ink-subtle shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
