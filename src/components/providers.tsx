"use client";

import { MotionConfig } from "motion/react";
import { ThemeSync } from "@/components/theme-toggle";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeSync />
      {children}
    </MotionConfig>
  );
}
