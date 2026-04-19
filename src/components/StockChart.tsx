"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  Tooltip, CartesianGrid, ReferenceLine,
} from "recharts";
import { ChartPoint, ChartRange, StockQuote } from "@/types";

interface Props {
  ticker: string;
  quote: StockQuote | null;
}

const RANGES: ChartRange[] = ["1W", "1M", "3M", "6M", "1Y"];

function fmt(date: string) {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function StockChart({ ticker, quote }: Props) {
  const [range, setRange] = useState<ChartRange>("1M");
  const [points, setPoints] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (r: ChartRange) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/chart?ticker=${encodeURIComponent(ticker)}&range=${r}`);
      const data = await res.json() as { points: ChartPoint[] };
      setPoints(data.points ?? []);
    } finally {
      setLoading(false);
    }
  }, [ticker]);

  useEffect(() => { load(range); }, [range, load]);

  const up = (quote?.changePercent ?? 0) >= 0;
  const lineColor = up ? "#34d399" : "#f87171";

  const minVal = points.length ? Math.min(...points.map(p => p.close)) : 0;
  const maxVal = points.length ? Math.max(...points.map(p => p.close)) : 0;
  const pad = (maxVal - minVal) * 0.08 || 1;

  const currency = quote?.currency ?? "USD";
  const currencyFmt = new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2 });

  return (
    <div className="space-y-3">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-zinc-300 font-semibold">{ticker}</span>
          {quote?.price != null && (
            <span className="ml-2 text-white font-bold">{currencyFmt.format(quote.price)}</span>
          )}
          {quote?.changePercent != null && (
            <span className={`ml-1.5 text-sm font-medium ${up ? "text-emerald-400" : "text-red-400"}`}>
              {up ? "+" : ""}{quote.changePercent.toFixed(2)}%
            </span>
          )}
        </div>
        {/* Range selector */}
        <div className="flex gap-1">
          {RANGES.map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className="px-2 py-0.5 rounded text-xs font-mono transition"
              style={range === r
                ? { background: "rgba(59,130,246,0.2)", color: "#93c5fd", border: "1px solid rgba(59,130,246,0.35)" }
                : { color: "#475569", border: "1px solid transparent" }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="h-44 w-full">
        {loading ? (
          <div className="h-full w-full rounded-xl animate-pulse" style={{ background: "rgba(255,255,255,0.03)" }} />
        ) : points.length === 0 ? (
          <div className="h-full flex items-center justify-center text-zinc-500 text-sm">No chart data</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={points} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={fmt}
                tick={{ fill: "#71717a", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[minVal - pad, maxVal + pad]}
                tickFormatter={v => currencyFmt.format(v)}
                tick={{ fill: "#71717a", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={60}
              />
              <Tooltip
                contentStyle={{ background: "#0e1017", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: "#64748b" }}
                itemStyle={{ color: lineColor }}
                formatter={(v) => [currencyFmt.format(Number(v)), "Close"]}
                labelFormatter={(l) => fmt(String(l))}
              />
              {points.length > 0 && (
                <ReferenceLine y={points[0].close} stroke="#52525b" strokeDasharray="3 3" />
              )}
              <Line
                type="monotone"
                dataKey="close"
                stroke={lineColor}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: lineColor }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
