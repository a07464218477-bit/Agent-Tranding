"use client";

import * as React from "react";
import { ArrowDownRight, ArrowUpRight, HeartPulse, Flame, X } from "lucide-react";
import { motion } from "framer-motion";
import type { Market } from "./types";
import { MotionNumber } from "./MotionNumber";
import { formatPct01, formatSignedPct, formatUsd } from "./mock";
import { Candles } from "./Candles";

function priceColor(change24h: number) {
  if (change24h > 0.0001) return "text-cyber-green";
  if (change24h < -0.0001) return "text-cyber-pink";
  return "text-white/75 light:text-black/60";
}

function priceGlow(change24h: number) {
  if (change24h > 0.0001) return "shadow-[0_0_18px_rgba(36,255,135,0.25)]";
  if (change24h < -0.0001) return "shadow-[0_0_18px_rgba(255,46,147,0.22)]";
  return "shadow-[0_0_18px_rgba(255,255,255,0.06)]";
}

type MarketCardProps = {
  market: Market;
  hot?: boolean;
  expanded?: boolean;
  dimmed?: boolean;
  onOpen?: (id: string) => void;
  onClose?: () => void;
  theme?: "dark" | "light";
};

export function MarketCard({
  market,
  hot,
  expanded,
  dimmed,
  onOpen,
  onClose,
  theme = "dark",
}: MarketCardProps) {
  const up = market.change24h >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;

  return (
    <motion.article
      layout
      onClick={() => (expanded ? undefined : onOpen?.(market.id))}
      className={[
        "glass-slab relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl",
        "shadow-[0_0_0_1px_rgba(255,255,255,0.03)] transition",
        "hover:border-white/20 hover:bg-white/10",
        "light:border-black/10 light:bg-white/55 light:hover:bg-white/65",
        expanded ? "cursor-default" : "cursor-pointer",
        dimmed ? "opacity-45" : "opacity-100",
        expanded
          ? "shadow-[0_0_0_1px_rgba(255,255,255,0.06),inset_0_0_24px_rgba(31,255,224,0.10)] light:shadow-[0_0_0_1px_rgba(11,18,34,0.10),inset_0_0_24px_rgba(11,18,34,0.08)]"
          : "",
      ].join(" ")}
    >
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-24 -left-24 h-56 w-56 rounded-full bg-cyber-cyan/10 blur-2xl" />
        <div className="absolute -bottom-24 -right-24 h-56 w-56 rounded-full bg-cyber-pink/10 blur-2xl" />
      </div>

      <div className="relative p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.22em] text-white/45">
                {market.category}
              </span>
              {hot ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/25 px-2 py-0.5 text-[11px] text-white/70">
                  <Flame className="h-3.5 w-3.5 text-cyber-gold" />
                  Hot
                </span>
              ) : null}
            </div>
            <h3 className="mt-2 line-clamp-2 text-base font-semibold text-white/92">
              {market.title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={[
                "grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-black/25",
                "text-white/80",
                "light:border-black/10 light:bg-white/60 light:text-black/70",
              ].join(" ")}
              title="Monitoring"
            >
              <motion.span
                animate={{ scale: [1, 1.05, 1], opacity: [0.5, 1, 0.5] }}
                transition={{
                  duration: 5.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="grid"
              >
                <HeartPulse className="h-4 w-4 text-cyber-cyan" />
              </motion.span>
            </span>
            {expanded ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose?.();
                }}
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-black/25 text-white/80 hover:border-white/20 hover:text-white transition light:border-black/10 light:bg-white/60 light:text-black/70"
                aria-label="Close"
                title="Close"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-white/10 bg-black/20 p-3 light:border-black/10 light:bg-white/60">
            <div className="text-[11px] uppercase tracking-[0.22em] text-white/45 light:text-black/45">Yes</div>
            <div className="mt-1 text-xl font-semibold">
              <MotionNumber
                value={market.yesPrice}
                format={(v) => formatPct01(v)}
                className={priceColor(market.change24h)}
                duration={0.8}
              />
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/20 p-3 light:border-black/10 light:bg-white/60">
            <div className="text-[11px] uppercase tracking-[0.22em] text-white/45 light:text-black/45">24h</div>
            <div className="mt-1 flex items-center gap-1.5 text-sm font-medium">
              <span className={["grid h-6 w-6 place-items-center rounded-lg border border-white/10 bg-white/5 light:border-black/10 light:bg-black/[0.03]", priceGlow(market.change24h)].join(" ")}>
                <Icon className={["h-4 w-4", priceColor(market.change24h)].join(" ")} />
              </span>
              <MotionNumber
                value={market.change24h}
                format={(v) => formatSignedPct(v)}
                className={priceColor(market.change24h)}
                duration={0.8}
              />
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/20 p-3 light:border-black/10 light:bg-white/60">
            <div className="text-[11px] uppercase tracking-[0.22em] text-white/45 light:text-black/45">Liquidity</div>
            <div className="mt-1 text-sm font-semibold text-white/85 light:text-black/75">
              <MotionNumber
                value={market.liquidityUsd}
                format={(v) => formatUsd(v)}
                className="text-white/85 light:text-black/75"
                duration={0.8}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-white/50 light:text-black/50">
          <span className="uppercase tracking-[0.22em]">Vol 24h</span>
          <MotionNumber
            value={market.volume24hUsd}
            format={(v) => formatUsd(v)}
            className="text-white/70 light:text-black/65"
            duration={0.8}
          />
        </div>

        {expanded ? (
          <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4 light:border-black/10 light:bg-white/60"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="text-[11px] uppercase tracking-[0.22em] text-white/45 light:text-black/45">
                Professional K-Line
              </div>
              <div className="text-xs text-white/50 light:text-black/50">
                1m candles · mock
              </div>
            </div>
            <div className="mt-3">
              <Candles marketId={market.id} lastPrice={market.yesPrice} theme={theme} />
            </div>
          </motion.div>
        ) : null}
      </div>
    </motion.article>
  );
}

