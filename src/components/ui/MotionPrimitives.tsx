'use client';

import React from 'react';
import { motion, type Variants } from 'framer-motion';

export interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, className = '' }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: 0.24,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface CardRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  innerClassName?: string;
}

const CARD_VARIANTS: Variants = {
  offscreen: {
    opacity: 0,
    y: 32,
    scale: 0.94,
    transition: {
      duration: 0.25,
      ease: [0.4, 0, 1, 1],
    },
  },
  onscreen: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      bounce: 0.24,
      duration: 0.68,
      delay,
    },
  }),
};

export function CardReveal({
  children,
  delay = 0,
  className = '',
  innerClassName = '',
}: CardRevealProps) {
  return (
    <motion.div
      initial="offscreen"
      whileInView="onscreen"
      viewport={{ once: true, amount: 0.12 }}
      className={className}
    >
      <motion.div
        custom={delay}
        variants={CARD_VARIANTS}
        className={`will-change-transform ${innerClassName}`.trim()}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
