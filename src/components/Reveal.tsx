"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion } from "motion/react";

export type RevealVariant = "left-to-right" | "up" | "card-open";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  variant?: RevealVariant;
  once?: boolean;
  amount?: number | "some";
  className?: string;
}

const VARIANT_CONFIG: Record<
  RevealVariant,
  {
    initial: { opacity: number; x?: number; y?: number; scale?: number };
    whileInView: { opacity: number; x?: number; y?: number; scale?: number };
  }
> = {
  "left-to-right": {
    initial: { opacity: 0, x: -28 },
    whileInView: { opacity: 1, x: 0 },
  },
  up: {
    initial: { opacity: 0, y: 26 },
    whileInView: { opacity: 1, y: 0 },
  },
  "card-open": {
    initial: { opacity: 0, y: 22, scale: 0.97 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
  },
};

export default function Reveal({
  children,
  delay = 0,
  variant = "card-open",
  once = false,
  amount = 0.12,
  className = "",
}: RevealProps) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      setIsReady(true);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const config = VARIANT_CONFIG[variant];
  const delaySeconds = delay > 2 ? delay / 1000 : delay;

  return (
    <motion.div
      initial={config.initial}
      whileInView={isReady ? config.whileInView : undefined}
      viewport={{ once, amount }}
      transition={{
        duration: 0.7,
        delay: delaySeconds,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className || undefined}
    >
      {children}
    </motion.div>
  );
}
