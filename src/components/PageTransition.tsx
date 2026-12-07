import {motion, useReducedMotion} from 'motion/react';
import React from 'react';

interface PageTransitionProps {
  children: React.ReactNode;
}

export function PageTransition({children}: PageTransitionProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 8}}
      animate={{opacity: 1, y: 0}}
      transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
    >
      {children}
    </motion.div>
  );
}
