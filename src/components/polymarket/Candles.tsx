"use client";

import * as React from "react";
import {
  CandlestickSeries,
  createChart,
  type CandlestickData,
  type ChartOptions,
  type DeepPartial,
  type IChartApi,
  type UTCTimestamp,
} from "lightweight-charts";

function rnd(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function clamp01(n: number) {
  return Math.max(0.02, Math.min(0.98, n));
}

function generateCandles(base: number, count = 60): CandlestickData<UTCTimestamp>[] {
  const out: CandlestickData<UTCTimestamp>[] = [];
  let price = clamp01(base);
  const start = Math.floor(Date.now() / 1000) - count * 60;

  for (let i = 0; i < count; i++) {
    const t = (start + i * 60) as UTCTimestamp;
    const open = price;
    const drift = rnd(-0.02, 0.02);
    const close = clamp01(open + drift);
    const high = clamp01(Math.max(open, close) + rnd(0.0, 0.015));
    const low = clamp01(Math.min(open, close) - rnd(0.0, 0.015));
    out.push({ time: t, open, high, low, close });
    price = close;
  }
  return out;
}

export function Candles({
  marketId,
  lastPrice,
  theme,
}: {
  marketId: string;
  lastPrice: number;
  theme: "dark" | "light";
}) {
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const chartRef = React.useRef<IChartApi | null>(null);
  const seriesRef = React.useRef<ReturnType<IChartApi["addSeries"]> | null>(null);
  const dataRef = React.useRef<CandlestickData<UTCTimestamp>[]>([]);

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const options: DeepPartial<ChartOptions> =
      theme === "dark"
        ? {
            layout: {
              background: { color: "rgba(0,0,0,0)" },
              textColor: "rgba(234,240,255,0.70)",
              fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
            },
            grid: {
              vertLines: { color: "rgba(255,255,255,0.04)" },
              horzLines: { color: "rgba(255,255,255,0.04)" },
            },
            rightPriceScale: { borderColor: "rgba(255,255,255,0.08)" },
            timeScale: { borderColor: "rgba(255,255,255,0.08)", timeVisible: true, secondsVisible: false },
            crosshair: { vertLine: { color: "rgba(31,255,224,0.18)" }, horzLine: { color: "rgba(31,255,224,0.18)" } },
          }
        : {
            layout: {
              background: { color: "rgba(0,0,0,0)" },
              textColor: "rgba(11,18,34,0.72)",
              fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
            },
            grid: {
              vertLines: { color: "rgba(11,18,34,0.06)" },
              horzLines: { color: "rgba(11,18,34,0.06)" },
            },
            rightPriceScale: { borderColor: "rgba(11,18,34,0.10)" },
            timeScale: { borderColor: "rgba(11,18,34,0.10)", timeVisible: true, secondsVisible: false },
            crosshair: { vertLine: { color: "rgba(11,18,34,0.18)" }, horzLine: { color: "rgba(11,18,34,0.18)" } },
          };

    const chart = createChart(host, options);
    chartRef.current = chart;

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "rgba(36,255,135,0.95)",
      downColor: "rgba(255,46,147,0.92)",
      borderUpColor: "rgba(36,255,135,0.95)",
      borderDownColor: "rgba(255,46,147,0.92)",
      wickUpColor: "rgba(36,255,135,0.65)",
      wickDownColor: "rgba(255,46,147,0.60)",
    });
    seriesRef.current = series;

    dataRef.current = generateCandles(clamp01(lastPrice));
    series.setData(dataRef.current);
    chart.timeScale().fitContent();

    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      chart.resize(Math.floor(width), Math.floor(height));
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [theme]);

  React.useEffect(() => {
    const series = seriesRef.current;
    if (!series) return;
    const data = dataRef.current;
    if (data.length === 0) return;

    // Stable updates: mutate only the latest candle (no re-init, no flicker).
    const last = data[data.length - 1]!;
    const close = clamp01(lastPrice);
    const next: CandlestickData<UTCTimestamp> = {
      ...last,
      close,
      high: Math.max(last.high, close),
      low: Math.min(last.low, close),
    };
    data[data.length - 1] = next;
    // `update` exists on series API; typings are generic here.
    (series as any).update(next);
  }, [lastPrice, marketId]);

  return <div ref={hostRef} className="h-[240px] w-full" />;
}

