import {ArrowLeft, ArrowUpRight, Maximize2, X} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useCallback, useEffect, useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {CTA} from '../components/CTA';
import {PageTransition} from '../components/PageTransition';
import {ProjectBlueprintCard} from '../components/ProjectBlueprintCard';
import {ProjectMeta} from '../components/ProjectMeta';
import {PublicEmptyState, PublicErrorState} from '../components/PublicStateBlocks';
import {usePortfolioContent, type DynamicProject} from '../context/PortfolioContext';
import {safeHref} from '../lib/safeUrl';

interface ProjectDetailPageProps {
  onOpenResume: () => void;
}

export function ProjectDetailPage({onOpenResume}: ProjectDetailPageProps) {
  const {slug = ''} = useParams<{slug: string}>();
  const navigate = useNavigate();
  const {projects, fetchProjectBySlug} = usePortfolioContent();
  const cachedProject = projects.find((p) => p.slug === slug) ?? null;

  const [project, setProject] = useState<DynamicProject | null>(cachedProject);
  const [loading, setLoading] = useState(!cachedProject);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeImageUrl, setActiveImageUrl] = useState(cachedProject?.image ?? '');
  const [activeImageAlt, setActiveImageAlt] = useState(cachedProject?.imageAlt ?? '');
  const [imgFailed, setImgFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const loadProject = useCallback(
    async (signal?: AbortSignal) => {
      if (!cachedProject) {
        setLoading(true);
      }
      setError(null);
      setNotFound(false);

      const res = await fetchProjectBySlug(slug, signal);
      if (signal?.aborted) return;

      if (res.project) {
        setProject(res.project);
        setActiveImageUrl(res.project.image);
        setActiveImageAlt(res.project.imageAlt);
        setImgFailed(false);
      } else if (!cachedProject) {
        setProject(null);
        setNotFound(res.notFound);
        setError(res.error);
      }
      setLoading(false);
    },
    [slug, fetchProjectBySlug, cachedProject],
  );

  useEffect(() => {
    const controller = new AbortController();
    loadProject(controller.signal);
    return () => controller.abort();
  }, [loadProject]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const extraGallery = (project?.gallery ?? []).filter(
    (img) => img.url && img.url !== project?.image,
  );

  const liveHref = safeHref(project?.liveUrl);
  const githubHref = safeHref(project?.githubUrl);
  const caseStudyHref = safeHref(project?.caseStudyUrl);

  const metaItems = project
    ? [
        {label: 'Role', value: project.role},
        {label: 'Year', value: project.year},
        {label: 'Client / Context', value: project.clientCompany},
        {label: 'Status', value: project.status},
      ].filter((m) => Boolean(m.value))
    : [];

  return (
    <PageTransition>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-8 md:pt-14">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (window.history.state && typeof window.history.state.idx === 'number' && window.history.state.idx > 0) {
                navigate(-1);
              } else {
                navigate('/projects');
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted hover:border-ink/25 hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>
          <Link
            to="/projects"
            className="text-xs font-medium text-ink-subtle hover:text-ink transition-colors"
          >
            All Projects
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 space-y-6 animate-pulse">
            <div className="h-10 w-2/3 rounded-xl bg-surface" />
            <div className="h-5 w-1/2 rounded-lg bg-surface" />
            <div className="aspect-[16/9] w-full rounded-2xl border border-hairline bg-surface" />
            <div className="h-40 w-full rounded-2xl border border-hairline bg-surface" />
          </div>
        ) : error ? (
          <div className="mt-8">
            <PublicErrorState
              title="Unable to load project details"
              message={error}
              onRetry={() => loadProject()}
            />
          </div>
        ) : notFound || !project ? (
          <div className="mt-8">
            <PublicEmptyState
              title="Project Not Found or Unpublished"
              description="This project either does not exist, has been removed, or is currently saved as a draft."
              action={
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink hover:opacity-90"
                >
                  <span>View Published Projects</span>
                </Link>
              }
            />
          </div>
        ) : (
          <article className="mt-8 space-y-10">
            {/* Header */}
            <header className="border-b border-hairline pb-8">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-mono tabular-nums text-ink-subtle">
                  Project {project.number}
                </span>
                <span className="text-ink-subtle">·</span>
                <span className="font-mono text-accent">{project.category}</span>
              </div>

              <h1 className="mt-3 font-display text-[clamp(1.95rem,4.2vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.02em] text-ink text-balance break-words">
                {project.title}
              </h1>

              <p className="mt-4 max-w-3xl text-sm sm:text-lg leading-relaxed text-ink-muted">
                {project.description}
              </p>

              {(liveHref || githubHref || caseStudyHref) && (
                <div className="mt-6 flex flex-wrap items-center gap-3 sm:gap-4 text-sm font-medium">
                  {liveHref && (
                    <a
                      href={liveHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-ink hover:opacity-90"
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
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-hairline bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-ink/25"
                    >
                      <span>Source Repository</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {caseStudyHref && (
                    <a
                      href={caseStudyHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-hairline bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-ink/25"
                    >
                      <span>External Case Study</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}

              {metaItems.length > 0 && (
                <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-hairline pt-6 sm:grid-cols-4">
                  {metaItems.map((m) => (
                    <div key={m.label} className="min-w-0">
                      <dt className="text-xs font-medium text-ink-subtle">
                        {m.label}
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-ink capitalize break-words">
                        {m.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </header>

            {/* Primary Visual & Gallery */}
            <div className="space-y-4">
              <div className="group relative overflow-hidden rounded-2xl border border-hairline bg-surface-elevated">
                {!imgFailed && activeImageUrl ? (
                  <div className="relative aspect-[16/9] w-full overflow-hidden">
                    <img
                      src={activeImageUrl}
                      alt={activeImageAlt}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      aria-label={`Expand ${project.title} visual`}
                      className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/65 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm hover:bg-black/80"
                    >
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Inspect Visual</span>
                    </button>
                  </div>
                ) : (
                  <div className="min-h-[250px] sm:aspect-[16/9] w-full">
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
                        className={`h-16 w-28 shrink-0 overflow-hidden rounded-lg border transition-colors ${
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
            </div>

            {/* Detailed Overview & Stack */}
            <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7 min-w-0 space-y-6">
                {project.longDescription && (
                  <section className="rounded-2xl border border-hairline bg-surface p-5 sm:p-8">
                    <h2 className="font-display text-lg font-semibold text-ink">
                      System Overview
                    </h2>
                    <p className="mt-3 whitespace-pre-line text-sm sm:text-base leading-relaxed text-ink-muted">
                      {project.longDescription}
                    </p>
                  </section>
                )}

                {project.architectureLayers.length > 0 && (
                  <section className="space-y-3">
                    <h2 className="font-display text-lg font-semibold text-ink">
                      Architecture Layers
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {project.architectureLayers.map((layer) => (
                        <div
                          key={layer.label}
                          className="rounded-xl border border-hairline bg-surface p-5"
                        >
                          <p className="font-display text-sm font-semibold text-ink">
                            {layer.label}
                          </p>
                          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-ink-muted">
                            {layer.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              <aside className="lg:col-span-5 space-y-6">
                {project.technologies.length > 0 && (
                  <div className="rounded-2xl border border-hairline bg-surface p-6">
                    <ProjectMeta
                      category="Technologies"
                      technologies={project.technologies}
                    />
                  </div>
                )}

                {project.scopeNotes.length > 0 && (
                  <div className="rounded-2xl border border-hairline bg-surface p-6 space-y-3">
                    <h2 className="font-display text-sm font-semibold text-ink">
                      Scope &amp; Engineering Notes
                    </h2>
                    <ul className="space-y-2.5 text-sm text-ink-muted">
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
              </aside>
            </div>
          </article>
        )}
      </section>

      <CTA onOpenResume={onOpenResume} />

      <AnimatePresence>
        {lightboxOpen && project && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{opacity: 0, scale: 0.97}}
              animate={{opacity: 1, scale: 1}}
              exit={{opacity: 0, scale: 0.97}}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-surface shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-hairline px-4 sm:px-5 py-3.5 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-hairline bg-surface-elevated px-3 py-1 text-xs font-medium text-ink-muted hover:text-ink shrink-0"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Back</span>
                  </button>
                  <p className="font-display text-sm font-semibold text-ink truncate">{project.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close lightbox"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairline bg-surface-elevated text-ink-muted hover:text-ink"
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
    </PageTransition>
  );
}
