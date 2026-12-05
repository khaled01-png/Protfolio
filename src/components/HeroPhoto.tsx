import {motion, useMotionValue, useReducedMotion, useSpring, useTransform} from 'motion/react';
import React, {useEffect, useRef, useState} from 'react';
import {usePortfolioContent} from '../context/PortfolioContext';

interface HeroPhotoProps {
  photoUrl?: string | null;
  alt?: string;
  interactiveSignals?: boolean;
}

interface TechnicalSignal {
  id: string;
  prefix: string;
  label: string;
  accentDot?: boolean;
  positionClass: string;
  hoverX: number;
  hoverY: number;
  hoverRotate: number;
  hoverScale: number;
  enterDelay: number;
  exitDelay: number;
  stiffness: number;
  damping: number;
  idleDriftX: number;
  idleDriftY: number;
  idleDuration: number;
  idleDelay: number;
}

const TECHNICAL_SIGNALS: TechnicalSignal[] = [
  {
    id: 'ts-node',
    prefix: 'ts',
    label: 'TypeScript · Node',
    positionClass: 'top-3 left-0 sm:-left-9',
    hoverX: -8,
    hoverY: -9,
    hoverRotate: -2.1,
    hoverScale: 1.05,
    enterDelay: 0.0,
    exitDelay: 0.04,
    stiffness: 290,
    damping: 22,
    idleDriftX: -1.5,
    idleDriftY: -3,
    idleDuration: 5.4,
    idleDelay: 0.1,
  },
  {
    id: 'api-endpoint',
    prefix: 'POST',
    label: '/api/workflows',
    accentDot: true,
    positionClass: '-top-3 right-0 sm:-right-8',
    hoverX: 9,
    hoverY: -10,
    hoverRotate: 1.9,
    hoverScale: 1.06,
    enterDelay: 0.045,
    exitDelay: 0.02,
    stiffness: 260,
    damping: 20,
    idleDriftX: 2,
    idleDriftY: -2.5,
    idleDuration: 6.1,
    idleDelay: 0.7,
  },
  {
    id: 'ai-automation',
    prefix: 'ai',
    label: 'Agent Automation',
    positionClass: 'top-[32%] -left-2 sm:-left-12',
    hoverX: -10,
    hoverY: -5,
    hoverRotate: -1.5,
    hoverScale: 1.05,
    enterDelay: 0.08,
    exitDelay: 0.0,
    stiffness: 245,
    damping: 21,
    idleDriftX: -2,
    idleDriftY: 2.5,
    idleDuration: 6.8,
    idleDelay: 0.35,
  },
  {
    id: 'postgres-cloud',
    prefix: 'db',
    label: 'PostgreSQL · Cloud',
    positionClass: 'top-[44%] -right-2 sm:-right-11',
    hoverX: 11,
    hoverY: -6,
    hoverRotate: 2.2,
    hoverScale: 1.05,
    enterDelay: 0.03,
    exitDelay: 0.05,
    stiffness: 275,
    damping: 23,
    idleDriftX: 1.5,
    idleDriftY: 3,
    idleDuration: 5.9,
    idleDelay: 1.1,
  },
  {
    id: 'system-ok',
    prefix: '200',
    label: 'OK · Production',
    accentDot: true,
    positionClass: '-bottom-3 left-1 sm:-left-7',
    hoverX: -6,
    hoverY: -7,
    hoverRotate: 1.4,
    hoverScale: 1.04,
    enterDelay: 0.065,
    exitDelay: 0.03,
    stiffness: 310,
    damping: 24,
    idleDriftX: 1.5,
    idleDriftY: -2,
    idleDuration: 5.1,
    idleDelay: 0.5,
  },
  {
    id: 'fullstack-sys',
    prefix: '{}',
    label: 'Full-Stack Systems',
    positionClass: 'bottom-7 -right-1 sm:-right-9',
    hoverX: 8,
    hoverY: -8,
    hoverRotate: -1.8,
    hoverScale: 1.06,
    enterDelay: 0.1,
    exitDelay: 0.01,
    stiffness: 255,
    damping: 20,
    idleDriftX: -1.5,
    idleDriftY: 2,
    idleDuration: 6.4,
    idleDelay: 0.9,
  },
];

export function HeroPhoto({photoUrl, alt, interactiveSignals = false}: HeroPhotoProps) {
  const {about} = usePortfolioContent();
  const resolvedPhotoUrl =
    photoUrl !== undefined ? photoUrl : (about?.profileImageUrl ?? null);
  const resolvedAlt =
    alt || about?.profileImageAlt || (about?.fullName ? `${about.fullName} portrait` : 'Portrait');

  const frameRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [isDesktopPointer, setIsDesktopPointer] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [resolvedPhotoUrl]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, {stiffness: 160, damping: 28, mass: 0.7});
  const smoothY = useSpring(mouseY, {stiffness: 160, damping: 28, mass: 0.7});

  // Restrained, visually stable micro-tilt on the portrait itself
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [2.2, -2.2]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-2.5, 2.5]);
  const innerX = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);
  const innerY = useTransform(smoothY, [-0.5, 0.5], [-4, 4]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const touchPointer = window.matchMedia('(hover: none)');
    const update = () => {
      setIsDesktopPointer(finePointer.matches && window.innerWidth >= 1024);
      setIsTouchDevice(touchPointer.matches);
    };
    update();
    window.addEventListener('resize', update);
    finePointer.addEventListener('change', update);
    touchPointer.addEventListener('change', update);
    return () => {
      window.removeEventListener('resize', update);
      finePointer.removeEventListener('change', update);
      touchPointer.removeEventListener('change', update);
    };
  }, []);

  const handleMouseEnter = () => {
    if (!isTouchDevice) setIsHovered(true);
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !isDesktopPointer || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleTouchToggle = () => {
    if (isTouchDevice && interactiveSignals) {
      setIsHovered((prev) => !prev);
    }
  };

  const showImage = Boolean(resolvedPhotoUrl) && !imgError;

  return (
    <motion.div
      ref={frameRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleTouchToggle}
      initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 20, scale: 0.97}}
      animate={{opacity: 1, y: 0, scale: 1}}
      transition={{duration: 0.6, ease: [0.16, 1, 0.3, 1]}}
      style={{perspective: 1200}}
      className={
        interactiveSignals
          ? 'relative mx-auto w-[244px] sm:w-[296px] lg:w-[310px]'
          : 'relative w-full max-w-[330px] sm:max-w-[350px] lg:max-w-none'
      }
    >
      {/* Subtle atmospheric aura behind portrait that softly warms on hover */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-4 -z-10 rounded-3xl transition-opacity duration-500 ${
          isHovered ? 'opacity-100' : 'opacity-45'
        } bg-[radial-gradient(circle_at_50%_45%,rgba(96,165,250,0.12),transparent_68%)]`}
      />

      {/* Stable Portrait Container */}
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {
                scale: isHovered ? 1.015 : 1,
              }
        }
        transition={{type: 'spring', stiffness: 180, damping: 26, mass: 0.8}}
        style={
          shouldReduceMotion || !isDesktopPointer
            ? undefined
            : {rotateX, rotateY, transformStyle: 'preserve-3d'}
        }
        className={`relative aspect-[4/5] w-full overflow-hidden rounded-2xl border bg-surface transition-colors duration-300 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.55)] ${
          isHovered ? 'border-ink/25' : 'border-hairline'
        }`}
      >
        {showImage ? (
          <>
            <motion.img
              src={resolvedPhotoUrl!}
              alt={resolvedAlt}
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              style={
                shouldReduceMotion || !isDesktopPointer
                  ? undefined
                  : {x: innerX, y: innerY, scale: 1.02}
              }
              className="h-full w-full object-cover object-[50%_20%]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-70"
            />
          </>
        ) : (
          /* Clean Architectural Portrait Monolith when no custom photo is uploaded (no circular orbit) */
          <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-surface p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-dot-matrix opacity-65"
            />

            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                isHovered ? 'opacity-100' : 'opacity-65'
              } bg-[radial-gradient(circle_at_50%_42%,rgba(96,165,250,0.12),transparent_62%)]`}
            />

            {/* Top subtle signature index */}
            <div className="relative z-10 flex items-center justify-between font-mono text-[11px] text-ink-subtle">
              <span>{about?.shortBrand || 'Khaled Md Rabbi'}</span>
              <span className="tabular-nums text-accent">SWE / AI</span>
            </div>

            {/* Minimal Architectural Monogram Plate (non-orbital) */}
            <div className="relative z-10 my-auto flex items-center justify-center">
              <div
                className={`relative flex h-28 w-28 items-center justify-center rounded-2xl border bg-surface-elevated/90 backdrop-blur-sm shadow-lg transition-colors duration-300 ${
                  isHovered ? 'border-accent/40' : 'border-hairline'
                }`}
              >
                <span className="font-display text-3xl font-bold tracking-tight text-ink">
                  KR
                </span>
              </div>
            </div>

            {/* Bottom editorial signature */}
            <div className="relative z-10 flex items-center justify-between border-t border-hairline pt-3.5 text-xs">
              <span className="font-medium text-ink truncate">
                {about?.brandName || 'KHALED MD RABBI'}
              </span>
              <span className="font-mono text-[11px] text-ink-subtle shrink-0">
                Dhaka · Remote
              </span>
            </div>
          </div>
        )}
      </motion.div>

      {/* Floating Technical Labels around the Portrait */}
      {interactiveSignals && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
          {TECHNICAL_SIGNALS.map((signal) => (
            <motion.div
              key={signal.id}
              initial={false}
              animate={
                shouldReduceMotion
                  ? {opacity: isHovered ? 1 : 0.82}
                  : {
                      x: isHovered ? signal.hoverX : 0,
                      y: isHovered ? signal.hoverY : 0,
                      rotate: isHovered ? signal.hoverRotate : 0,
                      scale: isHovered ? signal.hoverScale : 1,
                      opacity: isHovered ? 1 : 0.72,
                    }
              }
              transition={
                shouldReduceMotion
                  ? {duration: 0.2}
                  : {
                      type: 'spring',
                      stiffness: signal.stiffness,
                      damping: signal.damping,
                      mass: 0.78,
                      delay: isHovered ? signal.enterDelay : signal.exitDelay,
                    }
              }
              className={`absolute ${signal.positionClass}`}
            >
              <motion.div
                animate={
                  shouldReduceMotion
                    ? undefined
                    : {
                        x: [0, signal.idleDriftX, 0],
                        y: [0, signal.idleDriftY, 0],
                      }
                }
                transition={
                  shouldReduceMotion
                    ? undefined
                    : {
                        duration: signal.idleDuration,
                        delay: signal.idleDelay,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 sm:px-2.5 sm:py-1.5 font-mono text-[10px] sm:text-[11px] leading-none tracking-tight backdrop-blur-md transition-all duration-300 whitespace-nowrap ${
                  isHovered
                    ? 'border-accent/45 bg-surface-elevated/95 text-ink shadow-[0_10px_26px_-6px_rgba(37,99,235,0.16)] dark:shadow-[0_10px_28px_-6px_rgba(96,165,250,0.25)]'
                    : 'border-hairline bg-surface/80 text-ink-muted shadow-[0_8px_20px_-10px_rgba(0,0,0,0.38)]'
                }`}
              >
                {signal.accentDot && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                      isHovered
                        ? 'bg-accent shadow-[0_0_8px_rgba(96,165,250,0.7)]'
                        : 'bg-accent/55'
                    }`}
                  />
                )}
                <span
                  className={`text-[10px] font-medium transition-colors duration-300 ${
                    isHovered ? 'text-accent' : 'text-ink-subtle'
                  }`}
                >
                  {signal.prefix}
                </span>
                <span>{signal.label}</span>
              </motion.div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
