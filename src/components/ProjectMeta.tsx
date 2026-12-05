interface ProjectMetaProps {
  category: string;
  technologies: string[];
}

export function ProjectMeta({category, technologies}: ProjectMetaProps) {
  return (
    <div className="flex flex-col gap-1.5 text-xs sm:text-sm">
      <p className="font-medium text-ink-subtle">{category}</p>
      <p className="font-mono text-xs leading-relaxed text-ink-muted">
        {technologies.map((tech, idx) => (
          <span key={tech}>
            <span>{tech}</span>
            {idx < technologies.length - 1 && (
              <span aria-hidden="true" className="mx-2 text-ink-subtle">
                ·
              </span>
            )}
          </span>
        ))}
      </p>
    </div>
  );
}
