"use client";

import * as React from "react";
import { Search, Zap } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";
import type { Market, MarketCategory, TradeLog } from "./types";
import { initialCategories, initialMarkets } from "./mock";
import { Sidebar } from "./Sidebar";
import { MarketCard } from "./MarketCard";
import { TradeFeed } from "./TradeFeed";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { GeoParticles } from "@/components/background/GeoParticles";

const UI_UPDATE_MS = 2500;
const TRADE_STREAM_MS = 1500;
const SOURCE_POLL_MS = 1000;

type HotApiMarket = {
  id: string;
  title: string;
  conditionId: string;
  yesPrice: number;
  liquidityUsd: number;
  volume24hUsd: number;
  updatedAt: number;
};

async function fetchHot3(): Promise<HotApiMarket[]> {
  const res = await fetch("/api/polymarket/hot", { cache: "no-store" });
  if (!res.ok) throw new Error(`hot api failed: ${res.status}`);
  return (await res.json()) as HotApiMarket[];
}

function byHot(m: Market) {
  return m.volume24hUsd + m.liquidityUsd * 0.35 + Math.abs(m.change24h) * 2_000_000;
}

export function Dashboard() {
  const categories = React.useMemo(() => initialCategories(), []);
  const [active, setActive] = React.useState<MarketCategory | "All">("All");
  const [query, setQuery] = React.useState("");
  const [markets, setMarkets] = React.useState<Market[]>(() => initialMarkets());
  const [feed, setFeed] = React.useState<TradeLog[]>([]);
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const { resolvedTheme } = useTheme();
  const theme = (resolvedTheme === "light" ? "light" : "dark") as "light" | "dark";

  const sourceRef = React.useRef<Market[]>(markets);
  const lastSourceRef = React.useRef<Market[]>(markets);
  const pendingTradesRef = React.useRef<TradeLog[]>([]);

  React.useEffect(() => {
    sourceRef.current = markets;
  }, [markets]);

  React.useEffect(() => {
    let cancelled = false;

    const pollOnce = async () => {
      try {
        const hot = await fetchHot3();
        if (cancelled) return;

        const next: Market[] = hot.map((m, idx) => {
          const prev = sourceRef.current.find((p) => p.id === m.id);
          const change24h = prev ? m.yesPrice - prev.yesPrice : 0;
          return {
            id: m.id,
            title: m.title,
            category: idx === 0 ? "Trending" : idx === 1 ? "Elections" : "Macro",
            liquidityUsd: m.liquidityUsd,
            yesPrice: m.yesPrice,
            change24h,
            volume24hUsd: m.volume24hUsd,
            updatedAt: m.updatedAt,
          };
        });

        // Generate a single calm "trade" from the biggest mover.
        const prev = lastSourceRef.current;
        const mergedPrev = new Map(prev.map((x) => [x.id, x]));
        const deltas = next
          .map((m) => {
            const p = mergedPrev.get(m.id);
            const d = p ? m.yesPrice - p.yesPrice : 0;
            return { m, d };
          })
          .sort((a, b) => Math.abs(b.d) - Math.abs(a.d));

        const pick = deltas[0];
        if (pick && Math.abs(pick.d) > 0.0001) {
          const side: TradeLog["side"] = pick.d >= 0 ? "BUY" : "SELL";
          pendingTradesRef.current = [
            {
              id: `rt-${Date.now()}-${pick.m.id}`,
              ts: Date.now(),
              marketId: pick.m.id,
              marketTitle: pick.m.title,
              side,
              price: pick.m.yesPrice,
              sizeUsd: 500 + Math.round(Math.random() * 5500),
            },
            ...pendingTradesRef.current,
          ].slice(0, 200);
        }

        lastSourceRef.current = sourceRef.current;
        sourceRef.current = next;
      } catch {
        // Keep last good values; avoid UI noise.
      }
    };

    pollOnce();
    const sourceId = setInterval(pollOnce, SOURCE_POLL_MS);

    // Global UI sync interval (all values update together).
    const uiId = setInterval(() => {
      setMarkets(sourceRef.current);
    }, UI_UPDATE_MS);

    // Trade stream calmer (max 1 entry per 1.5s).
    const feedId = setInterval(() => {
      const next = pendingTradesRef.current.shift();
      if (!next) return;
      setFeed((f) => [next, ...f].slice(0, 24));
    }, TRADE_STREAM_MS);

    return () => {
      cancelled = true;
      clearInterval(sourceId);
      clearInterval(uiId);
      clearInterval(feedId);
    };
  }, []);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return markets
      .filter((m) => (active === "All" ? true : m.category === active))
      .filter((m) => (q ? m.title.toLowerCase().includes(q) : true))
      .sort((a, b) => byHot(b) - byHot(a));
  }, [markets, active, query]);

  const top = filtered.slice(0, 6);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-space-900 to-slate-950 light:from-pearl-50 light:via-pearl-100 light:to-pearl-50">
      <div className="absolute inset-0">
        <GeoParticles density={5} className="h-full w-full opacity-70 light:opacity-55" />
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-[-20%] top-[-25%] h-[520px] w-[520px] rounded-full bg-cyber-cyan/12 blur-3xl" />
        <div className="absolute right-[-15%] top-[5%] h-[520px] w-[520px] rounded-full bg-cyber-pink/10 blur-3xl" />
        <div className="absolute left-[30%] bottom-[-30%] h-[640px] w-[640px] rounded-full bg-cyber-gold/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-[1400px] px-4 py-6 lg:px-6">
        <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="glass-slab grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl text-white/85 shadow-[0_0_0_1px_rgba(255,255,255,0.03)] light:border-black/10 light:bg-white/60 light:text-black/70">
              <Zap className="h-5 w-5 text-cyber-gold" />
            </span>
            <div>
              <div className="text-[11px] uppercase tracking-[0.22em] text-white/50 light:text-black/45">
                Cyber Glass Dashboard
              </div>
              <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-white/95 light:text-ink-900">
                Polymarket 监控中
              </h1>
              <p className="mt-1 text-sm text-white/55 light:text-black/55">
                Hot markets, live ticks,{" "}
                <span className="font-semibold bg-gradient-to-r from-cyber-gold via-cyber-cyan to-cyber-gold bg-clip-text text-transparent drop-shadow-[0_0_10px_rgba(247,213,107,0.25)] light:drop-shadow-[0_0_10px_rgba(31,255,224,0.18)]">
                  Chenyu666专属频道
                </span>
              </p>
            </div>
          </div>

          <div className="w-full lg:max-w-md">
            <div className="flex items-center justify-between gap-3">
              <div className="glass-slab flex flex-1 items-center gap-2 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl px-4 py-3 shadow-[0_0_0_1px_rgba(255,255,255,0.03)] light:border-black/10 light:bg-white/60">
                <Search className="h-4 w-4 text-white/55 light:text-black/45" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search markets…"
                className="w-full bg-transparent text-sm text-white/85 placeholder:text-white/35 outline-none light:text-black/75 light:placeholder:text-black/35"
              />
                <span className="text-[11px] text-white/35 uppercase tracking-[0.22em] light:text-black/35">⌘K</span>
              </div>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <div className="grid gap-5 lg:grid-cols-[280px_1fr_360px]">
          <div className="lg:sticky lg:top-6 lg:self-start">
            <Sidebar categories={categories} active={active} onChange={setActive} />
          </div>

          <main className="space-y-5">
            <motion.div
              layout
              className="grid gap-4 sm:grid-cols-2"
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
              }}
            >
              {top.map((m, i) => {
                const expanded = expandedId === m.id;
                const dimmed = expandedId ? !expanded : false;
                return (
                  <motion.div
                    key={m.id}
                    layout
                    variants={{
                      hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
                      show: { opacity: 1, y: 0, filter: "blur(0px)" },
                    }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    className={expanded ? "sm:col-span-2" : ""}
                  >
                    <MarketCard
                      market={m}
                      hot={i < 2}
                      expanded={expanded}
                      dimmed={dimmed}
                      onOpen={(id) => setExpandedId(id)}
                      onClose={() => setExpandedId(null)}
                      theme={theme}
                    />
                  </motion.div>
                );
              })}
            </motion.div>
          </main>

          <div className="lg:sticky lg:top-6 lg:self-start">
            <TradeFeed items={feed} />
          </div>
        </div>

        <AnimatePresence>
          {expandedId ? (
            <motion.div
              key="focus-vignette"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none fixed inset-0 bg-black/25 light:bg-black/10"
            />
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

