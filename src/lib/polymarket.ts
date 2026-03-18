export const POLYMARKET_GAMMA_BASE = "https://gamma-api.polymarket.com";
export const POLYMARKET_CLOB_BASE = "https://clob.polymarket.com";

export type HotMarket = {
  id: string;
  title: string;
  conditionId: string;
  clobTokenIds: string[];
  outcomes?: string[];
  prices?: number[];
  volume24hClob?: number;
  liquidity?: number;
};

type GammaMarket = {
  id: string;
  question?: string | null;
  conditionId: string;
  clobTokenIds?: string | null; // JSON string array
  outcomes?: string | null; // JSON string array
  outcomePrices?: string | null; // JSON string array
  volume24hrClob?: number | null;
  liquidity?: string | null;
  active?: boolean | null;
  closed?: boolean | null;
};

function parseJsonArrayString<T>(s: string | null | undefined): T[] | undefined {
  if (!s) return undefined;
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? (v as T[]) : undefined;
  } catch {
    return undefined;
  }
}

function toNum(s: string | null | undefined): number | undefined {
  if (s == null) return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

export async function fetchHotMarketsFromGamma(limit = 3): Promise<HotMarket[]> {
  const url = new URL("/markets", POLYMARKET_GAMMA_BASE);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("offset", "0");
  url.searchParams.set("ascending", "false");
  // Prefer CLOB volume if supported; fallback to total volume ordering server-side.
  url.searchParams.set("order", "volume24hrClob,volume");
  url.searchParams.set("closed", "false");

  const res = await fetch(url.toString(), {
    // Server-side fetch; rely on Next caching headers at the route level.
    headers: { accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Gamma markets request failed: ${res.status}`);
  }

  const data = (await res.json()) as GammaMarket[];
  return data
    .filter((m) => m && (m.active ?? true) && !(m.closed ?? false))
    .slice(0, limit)
    .map((m) => ({
      id: m.id,
      title: m.question ?? "Untitled market",
      conditionId: m.conditionId,
      clobTokenIds: parseJsonArrayString<string>(m.clobTokenIds) ?? [],
      outcomes: parseJsonArrayString<string>(m.outcomes),
      prices: (parseJsonArrayString<string>(m.outcomePrices) ?? [])
        .map((x) => Number(x))
        .filter((n) => Number.isFinite(n)),
      volume24hClob: m.volume24hrClob ?? undefined,
      liquidity: toNum(m.liquidity),
    }));
}

export async function fetchMidpoints(tokenIds: string[]): Promise<Record<string, number>> {
  const res = await fetch(`${POLYMARKET_CLOB_BASE}/midpoints`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(tokenIds.map((token_id) => ({ token_id }))),
  });
  if (!res.ok) {
    throw new Error(`CLOB midpoints request failed: ${res.status}`);
  }
  const raw = (await res.json()) as Record<string, string>;
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) {
    const n = Number(v);
    if (Number.isFinite(n)) out[k] = n;
  }
  return out;
}

export function pickDisplayPrice(m: HotMarket, midpoints: Record<string, number>): number {
  // If we know outcomes, prefer "Yes" for binary markets.
  const outcomes = m.outcomes;
  const ids = m.clobTokenIds;
  if (outcomes?.length && ids.length === outcomes.length) {
    const yesIdx = outcomes.findIndex((o) => String(o).toLowerCase() === "yes");
    if (yesIdx >= 0) {
      const id = ids[yesIdx]!;
      return midpoints[id] ?? 0.5;
    }
  }
  // Otherwise, pick the max midpoint among known tokens.
  let best = 0.5;
  for (const id of ids) {
    const p = midpoints[id];
    if (typeof p === "number" && p > best) best = p;
  }
  return best;
}

