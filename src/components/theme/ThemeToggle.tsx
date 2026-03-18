"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={[
        "group inline-flex items-center gap-2 rounded-2xl px-3 py-2",
        "border border-white/10 bg-white/5 backdrop-blur-xl glass-slab",
        "text-sm text-white/80 hover:text-white/95 hover:border-white/20",
        "dark:border-white/10 dark:bg-white/5",
        "light:border-black/10 light:bg-white/60 light:text-black/75 light:hover:text-black/90",
        "transition-colors duration-500",
      ].join(" ")}
      aria-label="Toggle theme"
      title="Toggle theme"
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-black/20 text-white/80 group-hover:border-white/20 dark:border-white/10 dark:bg-black/20 light:border-black/10 light:bg-white/60 light:text-black/70">
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.span
              key="moon"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="grid"
            >
              <Moon className="h-4 w-4 text-cyber-cyan" />
            </motion.span>
          ) : (
            <motion.span
              key="sun"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="grid"
            >
              <Sun className="h-4 w-4 text-cyber-gold" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className="hidden sm:inline text-[11px] uppercase tracking-[0.22em] opacity-80">
        {isDark ? "Dark" : "Light"}
      </span>
    </button>
  );
}

