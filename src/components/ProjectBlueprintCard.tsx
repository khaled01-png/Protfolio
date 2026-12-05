import {ArrowUpRight, Layers} from 'lucide-react';
import type {DynamicProject} from '../context/PortfolioContext';

interface ProjectBlueprintCardProps {
  project: DynamicProject;
  showHoverHint?: boolean;
}

export function ProjectBlueprintCard({
  project,
  showHoverHint = false,
}: ProjectBlueprintCardProps) {
  const layers = project.architectureLayers.slice(0, 2);
  const techTags = project.technologies.slice(0, 4);

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-surface-elevated p-5 sm:p-7 text-left">
      {/* Subtle architectural dot matrix & accent glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot-matrix opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/10 blur-3xl"
      />

      {/* Top schematic header */}
      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-hairline pb-3">
        <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] tracking-wide">
          <span className="font-semibold tabular-nums text-accent">
            {project.number}
          </span>
          <span className="text-ink-subtle">/</span>
          <span className="truncate text-ink-muted">{project.category}</span>
          {project.status && (
            <>
              <span className="hidden sm:inline text-ink-subtle">·</span>
              <span className="hidden sm:inline uppercase tracking-wider text-ink-subtle">
                {project.status}
              </span>
            </>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
          <Layers className="h-3 w-3 text-accent" aria-hidden="true" />
          <span className="hidden sm:inline">System Blueprint</span>
        </span>
      </div>

      {/* Core title & verified architecture layers */}
      <div className="relative z-10 my-auto py-3">
        <p className="font-display text-lg sm:text-2xl font-bold leading-tight tracking-tight text-ink line-clamp-1">
          {project.shortTitle}
        </p>

        {layers.length > 0 ? (
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {layers.map((layer, idx) => (
              <div
                key={layer.label}
                className="rounded-xl border border-hairline bg-surface/80 p-3 backdrop-blur-xs"
              >
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                  <span className="tabular-nums">0{idx + 1}</span>
                  <span className="truncate font-semibold text-ink">
                    {layer.label}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted line-clamp-2">
                  {layer.detail}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-xs sm:text-sm text-ink-muted line-clamp-2">
            {project.subtitle}
          </p>
        )}
      </div>

      {/* Bottom verified stack strip */}
      <div className="relative z-10 flex items-center justify-between gap-3 border-t border-hairline pt-3">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          {techTags.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-hairline bg-surface/75 px-2 py-0.5 font-mono text-[10px] sm:text-[11px] text-ink-muted truncate max-w-[140px]"
            >
              {tech}
            </span>
          ))}
        </div>

        {showHoverHint && (
          <div
            aria-hidden="true"
            className="hidden sm:inline-flex shrink-0 items-center gap-1 rounded-full border border-hairline bg-surface px-3 py-1 text-[11px] font-medium text-ink opacity-0 translate-y-0.5 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0"
          >
            <span>Open Case Study</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
