import {motion, useMotionValue, useReducedMotion, useSpring, useTransform} from 'motion/react';
import React, {useEffect, useRef, useState} from 'react';
import {usePortfolioContent} from '../context/PortfolioContext';

interface HeroPhotoProps {
  photoUrl?: string | null;
  alt?: string;
}

export function HeroPhoto({photoUrl, alt}: HeroPhotoProps) {
  const {about} = usePortfolioContent();
  const resolvedPhotoUrl =
    photoUrl !== undefined ? photoUrl : (about?.profileImageUrl ?? null);
  const resolvedAlt =
    alt || about?.profileImageAlt || (about?.fullName ? `${about.fullName} portrait` : 'Portrait');

  const frameRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [isDesktopPointer, setIsDesktopPointer] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [resolvedPhotoUrl]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, {stiffness: 160, damping: 28, mass: 0.7});
  const smoothY = useSpring(mouseY, {stiffness: 160, damping: 28, mass: 0.7});

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [2, -2]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-2, 2]);
  const innerX = useTransform(smoothX, [-0.5, 0.5], [-3, 3]);
  const innerY = useTransform(smoothY, [-0.5, 0.5], [-3, 3]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => {
      setIsDesktopPointer(finePointer.matches && window.innerWidth >= 1024);
    };
    update();
    window.addEventListener('resize', update);
    finePointer.addEventListener('change', update);
    return () => {
      window.removeEventListener('resize', update);
      finePointer.removeEventListener('change', update);
    };
  }, []);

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

  const showImage = Boolean(resolvedPhotoUrl) && !imgError;

  return (
    <motion.div
      ref={frameRef}
      onMouseEnter={() => isDesktopPointer && setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 16, scale: 0.98}}
      animate={{opacity: 1, y: 0, scale: 1}}
      transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
      style={{perspective: 1200}}
      className="relative mx-auto w-full max-w-[260px] sm:max-w-[300px] lg:max-w-[340px]"
    >
      <motion.div
        animate={
          shouldReduceMotion || !isDesktopPointer
            ? undefined
            : {scale: isHovered ? 1.01 : 1}
        }
        transition={{type: 'spring', stiffness: 180, damping: 26, mass: 0.8}}
        style={
          shouldReduceMotion || !isDesktopPointer
            ? undefined
            : {rotateX, rotateY, transformStyle: 'preserve-3d'}
        }
        className={`relative aspect-[4/5] w-full overflow-hidden rounded-2xl border bg-surface transition-colors duration-300 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.45)] ${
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
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-70"
            />
          </>
        ) : (
          <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-surface p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-dot-matrix opacity-65"
            />

            <div className="relative z-10 flex items-center justify-between font-mono text-[11px] text-ink-subtle">
              <span>{about?.shortBrand || 'Khaled Md Rabbi'}</span>
              <span className="tabular-nums text-accent">SWE</span>
            </div>

            <div className="relative z-10 my-auto flex items-center justify-center">
              <div className="relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-2xl border border-hairline bg-surface-elevated/90 shadow-lg">
                <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                  KR
                </span>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2 border-t border-hairline pt-3.5 text-xs">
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
    </motion.div>
  );
}
