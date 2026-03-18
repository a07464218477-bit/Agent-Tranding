import type { Market, MarketCategory, TradeLog, TradeSide } from "./types";

const now = () => Date.now();

const categories: MarketCategory[] = [
  "Trending",
  "Elections",
  "Crypto",
  "Sports",
  "Tech",
  "Macro",
];

const seedMarkets: Array<Omit<Market, "updatedAt">> = [
  {
    id: "m-1",
    title: "Will Bitcoin break $100k by end of month?",
    category: "Crypto",
    liquidityUsd: 742_000,
    yesPrice: 0.56,
    change24h: 0.03,
    volume24hUsd: 1_820_000,
  },
  {
    id: "m-2",
    title: "Will the Fed cut rates at the next meeting?",
    category: "Macro",
    liquidityUsd: 1_120_000,
    yesPrice: 0.41,
    change24h: -0.02,
    volume24hUsd: 2_610_000,
  },
  {
    id: "m-3",
    title: "Will an AI model win a major coding contest this year?",
    category: "Tech",
    liquidityUsd: 356_000,
    yesPrice: 0.63,
    change24h: 0.01,
    volume24hUsd: 910_000,
  },
  {
    id: "m-4",
    title: "Will the home team win tonight’s derby?",
    category: "Sports",
    liquidityUsd: 214_000,
    yesPrice: 0.49,
    change24h: -0.01,
    volume24hUsd: 640_000,
  },
  {
    id: "m-5",
    title: "Will the leading candidate win the primary?",
    category: "Elections",
    liquidityUsd: 2_230_000,
    yesPrice: 0.58,
    change24h: 0.04,
    volume24hUsd: 5_120_000,
  },
  {
    id: "m-6",
    title: "Will a major exchange list a new meme coin this week?",
    category: "Trending",
    liquidityUsd: 488_000,
    yesPrice: 0.33,
    change24h: -0.03,
    volume24hUsd: 1_410_000,
  },
];

export function initialCategories(): MarketCategory[] {
  return categories;
}

export function initialMarkets(): Market[] {
  const t = now();
  return seedMarkets.map((m) => ({ ...m, updatedAt: t }));
}

function clamp01(n: number) {
  return Math.max(0.01, Math.min(0.99, n));
}

function rnd(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function formatSide(delta: number): TradeSide {
  return delta >= 0 ? "BUY" : "SELL";
}

export function tickMarkets(markets: Market[]): {
  markets: Market[];
  trades: TradeLog[];
} {
  const t = now();
  const trades: TradeLog[] = [];

  const next = markets.map((m) => {
    const drift = rnd(-0.012, 0.012);
    const newYes = clamp01(m.yesPrice + drift);
    const side = formatSide(drift);

    const sizeUsd = Math.round(rnd(200, 25_000));
    trades.push({
      id: `tr-${t}-${m.id}-${Math.round(rnd(1, 1e9))}`,
      ts: t,
      marketId: m.id,
      marketTitle: m.title,
      side,
      price: newYes,
      sizeUsd,
    });

    const change24h = clamp01(Math.abs(m.change24h + rnd(-0.006, 0.006))) * (m.change24h < 0 ? -1 : 1);
    return {
      ...m,
      yesPrice: newYes,
      change24h: Math.max(-0.12, Math.min(0.12, change24h + drift * 0.2)),
      volume24hUsd: Math.max(0, m.volume24hUsd + sizeUsd * rnd(0.5, 1.4)),
      updatedAt: t,
    };
  });

  return { markets: next, trades };
}

export function formatUsd(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatPct01(n: number) {
  return `${Math.round(n * 100)}%`;
}

export function formatSignedPct(n: number) {
  const sign = n > 0 ? "+" : "";
  return `${sign}${(n * 100).toFixed(1)}%`;
}

