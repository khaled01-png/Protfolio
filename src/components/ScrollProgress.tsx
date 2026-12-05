import {motion, useReducedMotion, useScroll, useSpring} from 'motion/react';

export function ScrollProgress() {
  const shouldReduceMotion = useReducedMotion();
  const {scrollYProgress} = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{scaleX}}
      className="fixed top-0 left-0 right-0 z-50 h-[2px] origin-left bg-accent pointer-events-none no-print"
    />
  );
}
