import { NextResponse } from "next/server";
import {
  fetchHotMarketsFromGamma,
  fetchMidpoints,
  pickDisplayPrice,
} from "@/lib/polymarket";

export const runtime = "nodejs";

export async function GET() {
  try {
    const markets = await fetchHotMarketsFromGamma(3);
    const tokenIds = markets.flatMap((m) => m.clobTokenIds).filter(Boolean);
    const midpoints = tokenIds.length ? await fetchMidpoints(tokenIds) : {};

    const payload = markets.map((m) => ({
      id: m.id,
      title: m.title,
      conditionId: m.conditionId,
      yesPrice: pickDisplayPrice(m, midpoints),
      liquidityUsd: m.liquidity ?? 0,
      volume24hUsd: m.volume24hClob ?? 0,
      updatedAt: Date.now(),
    }));

    return NextResponse.json(payload, {
      headers: {
        "cache-control": "no-store",
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}

