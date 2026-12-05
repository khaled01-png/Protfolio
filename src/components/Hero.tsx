import {motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring} from 'motion/react';
import {ArrowRight, ArrowUpRight, Check, Copy, Mail, User} from 'lucide-react';
import React, {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {usePortfolioContent} from '../context/PortfolioContext';
import {DisciplineMarquee} from './DisciplineMarquee';
import {HeroPhoto} from './HeroPhoto';
import {PublicEmptyState, PublicErrorState} from './PublicStateBlocks';

export function Hero() {
  const shouldReduceMotion = useReducedMotion();
  const {about, settings, aboutLoading, errors, refreshPortfolio} = usePortfolioContent();
  const stageRef = useRef<HTMLElement>(null);
  const [finePointer, setFinePointer] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    if (!settings?.email) return;
    try {
      await navigator.clipboard.writeText(settings.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      window.location.href = `mailto:${settings.email}`;
    }
  };

  const spotlightX = useMotionValue(50);
  const spotlightY = useMotionValue(35);
  const smoothSpotX = useSpring(spotlightX, {stiffness: 120, damping: 26});
  const smoothSpotY = useSpring(spotlightY, {stiffness: 120, damping: 26});
  const spotlightBackground = useMotionTemplate`radial-gradient(620px circle at ${smoothSpotX}% ${smoothSpotY}%, rgba(96, 165, 250, 0.11), transparent 65%)`;
  const dotMask = useMotionTemplate`radial-gradient(360px circle at ${smoothSpotX}% ${smoothSpotY}%, rgba(0,0,0,1), rgba(0,0,0,0.18) 65%, transparent 100%)`;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const handleStageMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (shouldReduceMotion || !finePointer || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const xPct = ((event.clientX - rect.left) / rect.width) * 100;
    const yPct = ((event.clientY - rect.top) / rect.height) * 100;
    spotlightX.set(xPct);
    spotlightY.set(yPct);
  };

  if (aboutLoading && !about) {
    return (
      <section
        aria-label="Loading profile hero"
        className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-16 md:pt-20 md:pb-24"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <div className="aspect-[4/5] w-full max-w-[340px] lg:max-w-none rounded-2xl border border-hairline bg-surface animate-pulse" />
          </div>
          <div className="lg:col-span-8 space-y-5">
            <div className="h-5 w-64 rounded bg-surface animate-pulse" />
            <div className="h-16 w-4/5 rounded-xl bg-surface animate-pulse" />
            <div className="h-7 w-2/3 rounded-lg bg-surface animate-pulse" />
            <div className="flex gap-3 pt-4">
              <div className="h-11 w-40 rounded-lg bg-surface animate-pulse" />
              <div className="h-11 w-44 rounded-lg bg-surface animate-pulse" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (errors.about && !about) {
    return (
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-16 md:pt-20 md:pb-24">
        <PublicErrorState
          title="Could not load portfolio profile"
          message={errors.about}
          onRetry={refreshPortfolio}
        />
      </section>
    );
  }

  if (!about) {
    return (
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-16 md:pt-20 md:pb-24">
        <PublicEmptyState
          title="Profile Currently Unavailable"
          description="The public profile section is currently unpublished or pending updates."
          action={
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-canvas hover:opacity-90"
            >
              <span>Browse Projects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
      </section>
    );
  }

  return (
    <section ref={stageRef} onMouseMove={handleStageMouseMove} className="relative overflow-hidden">
      {/* Interactive Dot-Matrix Field + Atmospheric Cursor Glow */}
      {!shouldReduceMotion && finePointer ? (
        <>
          <motion.div
            aria-hidden="true"
            style={{
              WebkitMaskImage: dotMask,
              maskImage: dotMask,
            }}
            className="pointer-events-none absolute inset-0 bg-dot-matrix opacity-90"
          />
          <motion.div
            aria-hidden="true"
            style={{background: spotlightBackground}}
            className="pointer-events-none absolute inset-0"
          />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dot-matrix opacity-35"
        />
      )}

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-16 md:pt-18 md:pb-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Centered Portrait + Floating Technical Signals */}
          <div className="lg:col-span-5 flex justify-center py-3">
            <HeroPhoto
              photoUrl={about.profileImageUrl}
              alt={about.profileImageAlt ?? undefined}
              interactiveSignals
            />
          </div>

          {/* Editorial Typographic Hierarchy */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <motion.p
              initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
              className="font-mono text-xs sm:text-sm tracking-wide text-accent text-balance"
            >
              {about.headlineRole}
            </motion.p>

            {/* Masked Kinetic Display Title */}
            <h1 className="mt-4 overflow-hidden font-display text-[clamp(2.55rem,5.4vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.025em] text-ink text-balance">
              <motion.span
                initial={shouldReduceMotion ? {y: 0, opacity: 1} : {y: '100%', opacity: 0}}
                animate={{y: 0, opacity: 1}}
                transition={{duration: 0.65, delay: 0.05, ease: [0.16, 1, 0.3, 1]}}
                className="block"
              >
                {about.brandName}
              </motion.span>
            </h1>

            {/* Clean Authoritative Supporting Statement */}
            <motion.p
              initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1]}}
              className="mt-5 max-w-2xl font-sans text-lg sm:text-xl lg:text-[1.45rem] font-normal leading-relaxed tracking-[-0.015em] text-ink-muted text-balance"
            >
              {about.supportingLine}
            </motion.p>

            {/* Crisp Monochrome Primary CTA + Hairline Secondary */}
            <motion.div
              initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.55, delay: 0.22, ease: [0.16, 1, 0.3, 1]}}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/projects"
                className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-canvas transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>Explore Projects</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface/80 backdrop-blur-sm px-6 py-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-ink/30 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <User className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                <span>About &amp; Experience</span>
              </Link>
            </motion.div>

            {/* Direct Email Contact Line on Homepage */}
            {settings?.email && (
              <motion.div
                initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 10}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.5, delay: 0.28, ease: [0.16, 1, 0.3, 1]}}
                className="mt-6 flex flex-wrap items-center gap-3 text-sm"
              >
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm text-ink-muted hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                >
                  <Mail className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>{settings.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1 rounded-md border border-hairline bg-surface/70 px-2 py-1 font-mono text-[11px] text-ink-subtle hover:border-ink/25 hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3 w-3 text-accent" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Editorial Marquee Section Divider */}
      <DisciplineMarquee />
    </section>
  );
}
