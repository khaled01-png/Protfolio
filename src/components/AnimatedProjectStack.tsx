import {motion, useReducedMotion} from 'motion/react';
import {ArrowRight, ArrowUpRight} from 'lucide-react';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import {usePortfolioContent, type DynamicProject} from '../context/PortfolioContext';
import {ProjectBlueprintCard} from './ProjectBlueprintCard';
import {ProjectMeta} from './ProjectMeta';
import {PublicEmptyState, PublicErrorState} from './PublicStateBlocks';

function FeaturedProjectRow({
  project,
  index,
  failedImage,
  onImageError,
}: {
  project: DynamicProject;
  index: number;
  failedImage: boolean;
  onImageError: () => void;
}) {
  const shouldReduceMotion = useReducedMotion();

  const showImage = Boolean(project.image) && !failedImage;
  const reverseColumns = index % 2 === 1;

  return (
    <motion.article
      initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 14}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.12}}
      transition={{duration: 0.3, ease: [0.16, 1, 0.3, 1]}}
      className="group grid grid-cols-1 items-center gap-6 sm:gap-8 border-t border-hairline pt-10 sm:pt-12 first:border-t-0 first:pt-0 lg:grid-cols-12 lg:gap-12"
    >
      {/* Editorial Visual Frame (Alternates Side on Desktop) */}
      <div
        className={`lg:col-span-7 min-w-0 overflow-hidden rounded-2xl border border-hairline bg-surface-elevated shadow-[0_18px_50px_-24px_rgba(0,0,0,0.45)] ${
          reverseColumns ? 'lg:order-2' : 'lg:order-1'
        }`}
      >
        <Link
          to={`/projects/${project.slug}`}
          className={`relative block w-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            showImage ? 'aspect-[16/9]' : 'min-h-[210px] sm:aspect-[16/9]'
          }`}
        >
          {showImage ? (
            <>
              <img
                src={project.image}
                alt={project.imageAlt}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={onImageError}
                className="h-full w-full object-cover transition-transform duration-300 ease-out md:group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-4 right-4 hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-3.5 py-1.5 text-xs font-medium text-white opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0"
              >
                <span>Open Case Study</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </>
          ) : (
            <ProjectBlueprintCard project={project} showHoverHint />
          )}
        </Link>
      </div>

      {/* Editorial Narrative & Metadata */}
      <div
        className={`lg:col-span-5 min-w-0 flex flex-col justify-between gap-5 sm:gap-6 ${
          reverseColumns ? 'lg:order-1' : 'lg:order-2'
        }`}
      >
        <div>
          <div className="flex items-baseline justify-between gap-4 border-b border-hairline pb-3.5 sm:pb-4">
            <span className="font-mono text-xs font-medium tracking-wider tabular-nums text-ink-subtle shrink-0">
              {project.number}
            </span>
            <span className="font-mono text-xs text-accent truncate">{project.category}</span>
          </div>

          <h3 className="mt-4 sm:mt-5 font-display text-xl sm:text-2xl lg:text-3xl font-bold leading-[1.12] tracking-[-0.02em] text-ink text-balance break-words">
            <Link
              to={`/projects/${project.slug}`}
              className="hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            >
              {project.title}
            </Link>
          </h3>

          <p className="mt-3 sm:mt-3.5 text-sm sm:text-base leading-relaxed text-ink-muted">
            {project.description}
          </p>
        </div>

        <div className="space-y-4 sm:space-y-5 border-t border-hairline pt-4 sm:pt-5">
          <ProjectMeta category="Technology" technologies={project.technologies} />

          <div>
            <Link
              to={`/projects/${project.slug}`}
              className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-ink transition-colors hover:text-accent whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            >
              <span>Inspect Case Study</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function AnimatedProjectStack() {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const {
    featuredProjects,
    projects,
    projectsLoading,
    errors,
    refreshPortfolio,
  } = usePortfolioContent();

  if (projectsLoading && projects.length === 0) {
    return (
      <div className="space-y-10">
        {[1, 2].map((n) => (
          <div
            key={n}
            className="grid grid-cols-1 gap-8 border-t border-hairline pt-8 first:border-t-0 first:pt-0 lg:grid-cols-12 animate-pulse"
          >
            <div className="lg:col-span-7 aspect-[16/9] rounded-2xl bg-surface" />
            <div className="lg:col-span-5 space-y-4 py-2">
              <div className="h-4 w-1/3 rounded bg-surface" />
              <div className="h-8 w-4/5 rounded bg-surface" />
              <div className="h-20 w-full rounded bg-surface" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (errors.projects && projects.length === 0) {
    return (
      <PublicErrorState
        title="Unable to load featured projects"
        message={errors.projects}
        onRetry={refreshPortfolio}
      />
    );
  }

  if (featuredProjects.length === 0) {
    if (projects.length > 0) {
      return (
        <PublicEmptyState
          title="No Featured Projects Selected"
          description="Published engineering case studies are available in the full projects archive."
          action={
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-canvas hover:opacity-90"
            >
              <span>Browse All Published Projects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
      );
    }

    return (
      <PublicEmptyState
        title="No Published Projects Yet"
        description="Published portfolio projects managed in the CMS will appear here automatically."
      />
    );
  }

  const visibleFeatured = featuredProjects.slice(0, 4);

  return (
    <div className="space-y-12 sm:space-y-16 md:space-y-24">
      {visibleFeatured.map((project, index) => (
        <FeaturedProjectRow
          key={project.id}
          project={project}
          index={index}
          failedImage={Boolean(failedImages[project.id])}
          onImageError={() =>
            setFailedImages((prev) => ({...prev, [project.id]: true}))
          }
        />
      ))}

      {projects.length > visibleFeatured.length && (
        <div className="flex justify-center border-t border-hairline pt-8 sm:pt-10">
          <Link
            to="/projects"
            className="group inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-full border border-hairline bg-surface px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span>View All {projects.length} Projects</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      )}
    </div>
  );
}
