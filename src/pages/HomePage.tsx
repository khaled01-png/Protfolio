import {motion, useReducedMotion} from 'motion/react';
import {ArrowRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import {AnimatedProjectStack} from '../components/AnimatedProjectStack';
import {CTA} from '../components/CTA';
import {Hero} from '../components/Hero';
import {PageTransition} from '../components/PageTransition';
import {PublicEmptyState, PublicErrorState} from '../components/PublicStateBlocks';
import {SectionHeading} from '../components/SectionHeading';
import {usePortfolioContent} from '../context/PortfolioContext';

interface HomePageProps {
  onOpenResume: () => void;
}

export function HomePage({onOpenResume}: HomePageProps) {
  const {
    experience,
    experienceLoading,
    skillGroups,
    skillsLoading,
    errors,
    refreshPortfolio,
  } = usePortfolioContent();
  const shouldReduceMotion = useReducedMotion();

  return (
    <PageTransition>
      <Hero />

      {/* Selected Featured Systems Preview */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 md:py-24">
        <SectionHeading
          index="01"
          title="Selected Engineering Systems"
          subtitle="Featured full-stack platforms, real-time IoT monitoring grids, and industry control systems."
          action={
            <Link
              to="/projects"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-accent transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            >
              <span>All Projects</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          }
        />

        <div className="mt-8 sm:mt-12">
          <AnimatedProjectStack />
        </div>
      </section>

      {/* Experience & Engineering Delivery */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-12 md:py-20">
        <SectionHeading
          index="02"
          title="Experience & Delivery"
          subtitle="Remote U.S. engineering internship and independent freelance full-stack software delivery."
          action={
            <Link
              to="/about"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-accent transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            >
              <span>Full Profile &amp; Milestones</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          }
        />

        <div className="mt-6 sm:mt-8">
          {experienceLoading && experience.length === 0 ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-28 rounded-xl border border-hairline bg-surface animate-pulse"
                />
              ))}
            </div>
          ) : errors.experience && experience.length === 0 ? (
            <PublicErrorState
              title="Unable to load experience overview"
              message={errors.experience}
              onRetry={refreshPortfolio}
            />
          ) : experience.length === 0 ? (
            <PublicEmptyState
              title="No Published Experience Yet"
              description="Published roles and engineering engagements will appear here once added in the CMS."
            />
          ) : (
            <div className="divide-y divide-hairline border-b border-hairline">
              {experience.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 12}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, amount: 0.2}}
                  transition={{duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1]}}
                  className="group grid grid-cols-1 gap-3 sm:gap-4 py-6 sm:py-8 transition-colors lg:grid-cols-12 lg:items-baseline lg:gap-8"
                >
                  <div className="lg:col-span-3 min-w-0">
                    <p className="font-mono text-xs tabular-nums text-accent">
                      {item.period}
                    </p>
                    <p className="mt-1 text-xs text-ink-subtle">{item.location}</p>
                  </div>
                  <div className="lg:col-span-4 min-w-0">
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-ink transition-colors group-hover:text-accent break-words">
                      {item.role}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-ink-muted">
                      {item.organization}
                    </p>
                  </div>
                  <div className="lg:col-span-5 space-y-2.5 min-w-0">
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {item.summary}
                    </p>
                    {item.focus.length > 0 && (
                      <p className="font-sans text-xs sm:text-[13px] font-medium leading-relaxed text-ink-subtle break-words">
                        {item.focus.join(' · ')}
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Core Technical Skills & Stack Overview */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-12 md:py-20">
        <SectionHeading
          index="03"
          title="Technical Skills & Stack"
          subtitle="Core languages, web frameworks, relational and document databases, AI workflow automation, and deployment tools."
          action={
            <Link
              to="/about"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-accent transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            >
              <span>Inspect Interactive Stack</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          }
        />

        <div className="mt-6 sm:mt-8">
          {skillsLoading && skillGroups.length === 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-36 rounded-2xl border border-hairline bg-surface animate-pulse"
                />
              ))}
            </div>
          ) : errors.skills && skillGroups.length === 0 ? (
            <PublicErrorState
              title="Unable to load technical skills"
              message={errors.skills}
              onRetry={refreshPortfolio}
            />
          ) : skillGroups.length === 0 ? (
            <PublicEmptyState
              title="No Published Skills Yet"
              description="Published technical skill groups will appear here once added."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {skillGroups.map((group, idx) => (
                <motion.div
                  key={group.id}
                  initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 12}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, amount: 0.18}}
                  transition={{duration: 0.4, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1]}}
                  className="flex min-w-0 flex-col justify-between rounded-2xl border border-hairline bg-surface p-5 sm:p-6"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 border-b border-hairline pb-3">
                      <h3 className="font-display text-base font-semibold text-ink">
                        {group.title}
                      </h3>
                      <span className="font-mono text-xs tabular-nums text-accent shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                      {group.summary}
                    </p>
                  </div>

                  <p className="mt-5 border-t border-hairline pt-4 font-sans text-xs sm:text-[13px] font-medium leading-relaxed text-ink break-words">
                    {group.items.join(' · ')}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <CTA onOpenResume={onOpenResume} />
    </PageTransition>
  );
}
