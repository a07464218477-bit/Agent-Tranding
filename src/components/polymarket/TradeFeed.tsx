"use client";

import * as React from "react";
import { ArrowDownLeft, ArrowUpRight, Activity } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { TradeLog } from "./types";
import { formatPct01, formatUsd } from "./mock";
import { MotionNumber } from "./MotionNumber";

function sideColor(side: TradeLog["side"]) {
  return side === "BUY" ? "text-cyber-green" : "text-cyber-pink";
}

export function TradeFeed({ items }: { items: TradeLog[] }) {
  return (
    <section className="h-full rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-[0_0_0_1px_rgba(255,255,255,0.03)] overflow-hidden">
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-black/25 text-white/80">
              <Activity className="h-4 w-4 text-cyber-cyan" />
            </span>
            <div>
              <div className="text-sm font-semibold text-white/90">Trade stream</div>
              <div className="text-xs text-white/50">Real-time flow log</div>
            </div>
          </div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-white/45">Live</div>
        </div>
      </div>

      <div className="max-h-[calc(100vh-14rem)] overflow-auto p-3 [scrollbar-width:thin]">
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {items.map((t) => {
              const Icon = t.side === "BUY" ? ArrowUpRight : ArrowDownLeft;
              return (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 hover:bg-black/25 transition"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-xs text-white/70">{t.marketTitle}</div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-white/50">
                        <span className={["inline-flex items-center gap-1", sideColor(t.side)].join(" ")}>
                          <Icon className="h-3.5 w-3.5" />
                          {t.side}
                        </span>
                        <span className="text-white/25">•</span>
                        <MotionNumber
                          value={t.price}
                          format={(v) => formatPct01(v)}
                          className={sideColor(t.side)}
                          duration={0.8}
                        />
                      </div>
                    </div>
                    <MotionNumber
                      value={t.sizeUsd}
                      format={(v) => formatUsd(v)}
                      className="text-xs font-semibold text-white/80"
                      duration={0.8}
                    />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
            {items.length === 0 ? (
              <div className="p-6 text-center text-sm text-white/55">Waiting for ticks…</div>
            ) : null}
        </div>
      </div>
    </section>
  );
}

