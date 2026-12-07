import {motion, useReducedMotion} from 'motion/react';
import React from 'react';

interface SectionHeadingProps {
  index?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function SectionHeading({index, title, subtitle, action}: SectionHeadingProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 14}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.3}}
      transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
      className="flex flex-col gap-5 border-b border-hairline pb-7 md:flex-row md:items-end md:justify-between"
    >
      <div className="max-w-2xl">
        <div className="flex items-baseline gap-3">
          {index && (
            <span className="font-mono text-sm sm:text-base font-medium tabular-nums text-accent">
              {index}.
            </span>
          )}
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-ink text-balance">
            {title}
          </h2>
        </div>
        {subtitle && (
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-ink-muted">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </motion.div>
  );
}
