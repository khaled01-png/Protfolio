const MARQUEE_ITEMS = [
  'Software Engineering',
  'Full-Stack Systems',
  'AI Workflow Automation',
  'Flask & REST APIs',
  'Real-Time IoT & MQTT',
  'React & TypeScript',
  'PostgreSQL & MongoDB',
  'Docker & Cloud Delivery',
];

export function DisciplineMarquee() {
  return (
    <div
      aria-label="Core engineering disciplines"
      className="marquee-wrap relative overflow-hidden border-y border-hairline bg-surface/60 py-3.5 select-none"
    >
      <div className="animate-marquee items-center">
        {[0, 1].map((copyIndex) => (
          <div
            key={copyIndex}
            aria-hidden={copyIndex === 1}
            className="flex shrink-0 items-center"
          >
            {MARQUEE_ITEMS.map((item) => (
              <div key={`${copyIndex}-${item}`} className="flex items-center">
                <span className="px-5 font-sans text-xs font-medium tracking-wide text-ink-muted whitespace-nowrap">
                  {item}
                </span>
                <span aria-hidden="true" className="text-accent font-mono text-xs">
                  ·
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
