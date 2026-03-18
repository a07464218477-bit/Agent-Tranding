"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";

type MotionNumberProps = {
  value: number;
  format: (n: number) => string;
  className?: string;
  duration?: number; // seconds
};

export function MotionNumber({ value, format, className, duration = 0.8 }: MotionNumberProps) {
  const mv = useMotionValue(value);

  React.useEffect(() => {
    const controls = animate(mv, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [mv, value, duration]);

  const text = useTransform(mv, (v) => format(v));

  return (
    <motion.span className={className} aria-label={format(value)}>
      {text as unknown as React.ReactNode}
    </motion.span>
  );
}

