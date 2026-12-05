import {motion, useReducedMotion} from 'motion/react';
import React from 'react';

interface PageTransitionProps {
  children: React.ReactNode;
}

export function PageTransition({children}: PageTransitionProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: 14}}
      animate={{opacity: 1, y: 0}}
      exit={shouldReduceMotion ? {opacity: 1} : {opacity: 0, y: -10}}
      transition={{duration: 0.34, ease: [0.22, 1, 0.36, 1]}}
    >
      {children}
    </motion.div>
  );
}
