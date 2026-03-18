"use client";

import * as React from "react";

type AnimatedNumberProps = {
  valueKey: string | number;
  className?: string;
  children: React.ReactNode;
};

export function AnimatedNumber({ valueKey, className, children }: AnimatedNumberProps) {
  return (
    <span key={valueKey} className={["inline-block animate-number-refresh", className].filter(Boolean).join(" ")}>
      {children}
    </span>
  );
}

