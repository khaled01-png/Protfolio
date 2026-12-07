import {ArrowLeft} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Link, useNavigate, useSearchParams} from 'react-router-dom';
import {CTA} from '../components/CTA';
import {PageTransition} from '../components/PageTransition';
import {ProjectShowcase} from '../components/ProjectShowcase';
import {PublicEmptyState, PublicErrorState} from '../components/PublicStateBlocks';
import {usePortfolioContent} from '../context/PortfolioContext';

interface ProjectsPageProps {
  onOpenResume: () => void;
}

export function ProjectsPage({onOpenResume}: ProjectsPageProps) {
  const {projects, projectsLoading, errors, refreshPortfolio} = usePortfolioContent();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const highlightId = searchParams.get('highlight');
  const [filter, setFilter] = useState<string>('All');

  const handleBack = () => {
    if (window.history.state && typeof window.history.state.idx === 'number' && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];

  useEffect(() => {
    if (filter !== 'All' && !categories.includes(filter)) {
      setFilter('All');
    }
  }, [categories, filter]);

  useEffect(() => {
    if (!highlightId || projectsLoading) return;
    setFilter('All');
    const timer = setTimeout(() => {
      const el = document.getElementById(highlightId);
      if (el) {
        el.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [highlightId, projectsLoading]);

  const visibleProjects =
    filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  return (
    <PageTransition>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-8 md:pt-14">
        <button
          type="button"
          onClick={handleBack}
          className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted hover:border-ink/25 hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="flex flex-col gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl min-w-0">
            <p className="font-mono text-xs tracking-wide text-accent">Case Studies</p>
            <h1 className="mt-2.5 font-display text-[clamp(1.95rem,4.2vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.02em] text-ink text-balance break-words">
              Selected Projects &amp; Systems
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-ink-muted">
              Engineering case studies across full-stack web platforms, real-time IoT telemetry,
              industry operations, and AI workflow automation.
            </p>
          </div>

          {/* Interactive Category Filter */}
          {projects.length > 0 && (
            <div
              role="group"
              aria-label="Filter projects by domain"
              className="flex w-full lg:w-auto flex-wrap items-center gap-1 rounded-lg border border-hairline bg-surface-elevated p-1 self-start lg:self-auto"
            >
              {categories.map((option) => {
                const active = filter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(option)}
                    className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      active
                        ? 'bg-surface text-ink shadow-xs border border-hairline'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-8 sm:mt-10 space-y-8 sm:space-y-10 md:space-y-14">
          {projectsLoading && projects.length === 0 ? (
            [1, 2].map((n) => (
              <div
                key={n}
                className="rounded-2xl border border-hairline bg-surface p-6 sm:p-10 animate-pulse space-y-6"
              >
                <div className="h-5 w-1/3 rounded bg-surface-elevated" />
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-5 space-y-4">
                    <div className="h-8 w-4/5 rounded bg-surface-elevated" />
                    <div className="h-24 w-full rounded bg-surface-elevated" />
                    <div className="h-12 w-full rounded bg-surface-elevated" />
                  </div>
                  <div className="lg:col-span-7 aspect-[16/9] rounded-xl bg-surface-elevated" />
                </div>
              </div>
            ))
          ) : errors.projects && projects.length === 0 ? (
            <PublicErrorState
              title="Could not load published projects"
              message={errors.projects}
              onRetry={refreshPortfolio}
            />
          ) : projects.length === 0 ? (
            <PublicEmptyState
              title="No Published Projects Yet"
              description="There are currently no published projects in the portfolio. Projects saved as drafts remain private until published in the CMS."
              action={
                <Link
                  to="/about"
                  className="inline-flex items-center rounded-lg border border-hairline bg-surface-elevated px-4 py-2 text-xs font-medium text-ink hover:border-ink/25"
                >
                  Explore Experience &amp; Stack
                </Link>
              }
            />
          ) : visibleProjects.length === 0 ? (
            <PublicEmptyState
              title={`No published projects in "${filter}"`}
              description="Reset the active category filter to inspect all published case studies."
              action={
                <button
                  type="button"
                  onClick={() => setFilter('All')}
                  className="rounded-lg border border-hairline bg-surface-elevated px-4 py-2 text-xs font-medium text-ink hover:border-ink/25"
                >
                  Show All Projects
                </button>
              }
            />
          ) : (
            visibleProjects.map((project) => (
              <ProjectShowcase
                key={project.id}
                project={project}
                highlighted={highlightId === project.id}
              />
            ))
          )}
        </div>
      </section>

      <CTA
        onOpenResume={onOpenResume}
        title="Interested in collaborating on a full-stack or automation build?"
        description="Explore my experience and technical stack on the About page, or reach out directly by email."
      />
    </PageTransition>
  );
}
