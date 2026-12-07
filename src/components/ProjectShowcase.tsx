import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import type {DynamicProject} from '../context/PortfolioContext';
import {safeHref} from '../lib/safeUrl';
import {ProjectBlueprintCard} from './ProjectBlueprintCard';
import {ProjectMeta} from './ProjectMeta';

interface ProjectShowcaseProps {
  project: DynamicProject;
  highlighted?: boolean;
}

export function ProjectShowcase({project, highlighted = false}: ProjectShowcaseProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeImageUrl, setActiveImageUrl] = useState(project.image);
  const [activeImageAlt, setActiveImageAlt] = useState(project.imageAlt);
  const [imgFailed, setImgFailed] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setActiveImageUrl(project.image);
    setActiveImageAlt(project.imageAlt);
    setImgFailed(false);
  }, [project.image, project.imageAlt]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const extraGallery = (project.gallery ?? []).filter(
    (img) => img.url && img.url !== project.image,
  );

  const liveHref = safeHref(project.liveUrl);
  const githubHref = safeHref(project.githubUrl);
  const caseStudyHref = safeHref(project.caseStudyUrl);

  const metaParts = [
    project.role,
    project.clientCompany,
    project.year,
  ].filter(Boolean);

  return (
    <>
      <motion.article
        id={project.id}
        initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 20}}
        whileInView={{opacity: 1, y: 0}}
        viewport={{once: true, amount: 0.15}}
        transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
        className={`rounded-2xl border bg-surface p-4 sm:p-7 lg:p-10 transition-colors ${
          highlighted ? 'border-accent/60' : 'border-hairline'
        }`}
      >
        {/* Top Metadata Strip */}
        <div className="flex flex-wrap items-baseline justify-between gap-2 sm:gap-3 border-b border-hairline pb-4 sm:pb-5">
          <div className="flex flex-wrap items-baseline gap-2.5 sm:gap-3 min-w-0">
            <span className="font-mono text-sm tabular-nums text-ink-subtle shrink-0">
              {project.number}
            </span>
            <span className="text-xs font-medium text-ink-muted break-words">
              {metaParts.length > 0 ? metaParts.join(' · ') : project.subtitle}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {project.status && (
              <span className="font-sans text-xs font-medium capitalize text-ink-subtle">
                {project.status}
              </span>
            )}
            <span className="font-sans text-xs font-medium text-accent">{project.category}</span>
          </div>
        </div>

        {/* Title & Description */}
        <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 min-w-0">
            <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-semibold tracking-tight text-ink text-balance break-words">
              <Link
                to={`/projects/${project.slug}`}
                className="hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
              >
                {project.title}
              </Link>
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-ink-muted">
              {project.description}
            </p>

            {project.longDescription &&
              project.longDescription !== project.description && (
                <p className="mt-3 text-xs sm:text-sm leading-relaxed text-ink-subtle">
                  {project.longDescription}
                </p>
              )}

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium">
              <Link
                to={`/projects/${project.slug}`}
                className="inline-flex items-center gap-1 text-ink hover:text-accent transition-colors"
              >
                <span>View Details</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              {liveHref && (
                <a
                  href={liveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-accent hover:underline"
                >
                  <span>Live Demo</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {githubHref && (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-ink-muted hover:text-ink"
                >
                  <span>Source</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {caseStudyHref && (
                <a
                  href={caseStudyHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-ink-muted hover:text-ink"
                >
                  <span>Case Study</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            {project.technologies.length > 0 && (
              <div className="mt-6 border-t border-hairline pt-5">
                <ProjectMeta
                  category="Technologies & Scope"
                  technologies={project.technologies}
                />
              </div>
            )}

            {project.scopeNotes.length > 0 && (
              <div className="mt-6 space-y-2.5 border-t border-hairline pt-5">
                <p className="text-xs font-medium text-ink-subtle">System Scope</p>
                <ul className="space-y-2 text-sm text-ink-muted">
                  {project.scopeNotes.map((note) => (
                    <li key={note} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Large Editorial Visual + Architecture Breakdown */}
          <div className="lg:col-span-7 min-w-0 space-y-5 sm:space-y-6">
            <div className="group relative overflow-hidden rounded-xl border border-hairline bg-surface-elevated">
              {!imgFailed && activeImageUrl ? (
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <img
                    src={activeImageUrl}
                    alt={activeImageAlt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={`Expand ${project.title} visual`}
                    className="absolute bottom-3 right-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/20 bg-black/65 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Inspect Visual</span>
                  </button>
                </div>
              ) : (
                <div className="min-h-[210px] sm:aspect-[16/9] w-full">
                  <ProjectBlueprintCard project={project} />
                </div>
              )}
            </div>

            {extraGallery.length > 0 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {[
                  ...(project.image
                    ? [{id: 0, url: project.image, alt: project.imageAlt}]
                    : []),
                  ...extraGallery,
                ].map((thumb) => (
                  <button
                    key={thumb.id}
                    type="button"
                    onClick={() => {
                      setActiveImageUrl(thumb.url);
                      setActiveImageAlt(thumb.alt || project.title);
                      setImgFailed(false);
                    }}
                    className={`h-14 w-24 shrink-0 overflow-hidden rounded-lg border transition-colors ${
                      activeImageUrl === thumb.url ? 'border-accent' : 'border-hairline'
                    }`}
                  >
                    <img
                      src={thumb.url}
                      alt={thumb.alt || project.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Architecture Layers */}
            {project.architectureLayers.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {project.architectureLayers.map((layer) => (
                  <div
                    key={layer.label}
                    className="rounded-xl border border-hairline bg-surface-elevated/50 p-4 min-w-0"
                  >
                    <p className="font-display text-xs font-semibold text-ink">
                      {layer.label}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                      {layer.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.article>

      {/* Fullscreen Media Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} visual lightbox`}
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{opacity: 0, scale: 0.97}}
              animate={{opacity: 1, scale: 1}}
              exit={{opacity: 0, scale: 0.97}}
              transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-surface shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-hairline px-4 sm:px-5 py-3.5 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-hairline bg-surface-elevated px-3 py-1 text-xs font-medium text-ink-muted hover:text-ink shrink-0 transition-colors"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Back</span>
                  </button>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold text-ink truncate">{project.title}</p>
                    <p className="text-xs text-ink-muted truncate">{project.subtitle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close visual lightbox"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairline bg-surface-elevated text-ink-muted hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex min-h-0 flex-1 items-center justify-center bg-black p-2 sm:p-4">
                <img
                  src={activeImageUrl || project.image}
                  alt={activeImageAlt || project.imageAlt}
                  referrerPolicy="no-referrer"
                  className="max-h-[75dvh] w-full object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
