export type MarketCategory =
  | "Trending"
  | "Elections"
  | "Crypto"
  | "Sports"
  | "Tech"
  | "Macro";

export type Market = {
  id: string;
  title: string;
  category: MarketCategory;
  liquidityUsd: number;
  yesPrice: number; // 0..1
  change24h: number; // -1..1 (absolute change in price)
  volume24hUsd: number;
  updatedAt: number;
};

export type TradeSide = "BUY" | "SELL";

export type TradeLog = {
  id: string;
  ts: number;
  marketId: string;
  marketTitle: string;
  side: TradeSide;
  price: number; // 0..1
  sizeUsd: number;
};

