"use client";

import * as React from "react";
import { Layers, Radar, Sparkles } from "lucide-react";
import type { MarketCategory } from "./types";

const iconByCategory: Record<MarketCategory, React.ReactNode> = {
  Trending: <Sparkles className="h-4 w-4" />,
  Elections: <Layers className="h-4 w-4" />,
  Crypto: <Radar className="h-4 w-4" />,
  Sports: <Radar className="h-4 w-4" />,
  Tech: <Layers className="h-4 w-4" />,
  Macro: <Layers className="h-4 w-4" />,
};

type SidebarProps = {
  categories: MarketCategory[];
  active: MarketCategory | "All";
  onChange: (next: MarketCategory | "All") => void;
};

export function Sidebar({ categories, active, onChange }: SidebarProps) {
  const items: Array<{ id: MarketCategory | "All"; label: string; icon: React.ReactNode }> = [
    { id: "All", label: "All", icon: <Sparkles className="h-4 w-4" /> },
    ...categories.map((c) => ({ id: c, label: c, icon: iconByCategory[c] })),
  ];

  return (
    <aside className="h-full rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
      <div className="p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-white/70">
            <span className="inline-flex h-2 w-2 rounded-full bg-cyber-cyan/80 shadow-[0_0_16px_rgba(31,255,224,0.65)]" />
            <span className="uppercase tracking-[0.18em]">Monitor</span>
          </div>
          <div className="text-xs text-white/50">Live</div>
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3">
          <div className="text-xs text-white/60 uppercase tracking-[0.18em]">Polymarket</div>
          <div className="mt-1 text-lg font-semibold text-cyber-gold">监控中</div>
        </div>
      </div>

      <nav className="px-3 pb-3">
        <div className="px-2 pb-2 text-[11px] uppercase tracking-[0.22em] text-white/45">
          Categories
        </div>
        <div className="space-y-1">
          {items.map((it) => {
            const isActive = active === it.id;
            return (
              <button
                key={it.id}
                onClick={() => onChange(it.id)}
                className={[
                  "group w-full rounded-xl px-3 py-2 text-left transition",
                  "border border-transparent hover:border-white/10 hover:bg-white/5",
                  isActive ? "bg-white/10 border-white/20" : "",
                ].join(" ")}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={[
                      "grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/5 text-white/70",
                      isActive
                        ? "text-cyber-cyan shadow-[0_0_18px_rgba(31,255,224,0.35)]"
                        : "group-hover:text-white/85",
                    ].join(" ")}
                  >
                    {it.icon}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={[
                        "truncate text-sm font-medium",
                        isActive ? "text-white" : "text-white/75 group-hover:text-white/90",
                      ].join(" ")}
                    >
                      {it.label}
                    </div>
                    <div className="text-xs text-white/45">Signals & flow</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}

