"use client";

import { TrendingUp, TrendingDown, Minus, Lock } from "lucide-react";
import { StockQuote } from "@/types";

interface Props {
  ticker: string | null;
  quote: StockQuote | null;
  loading?: boolean;
}

export default function TickerBadge({ ticker, quote, loading }: Props) {
  if (!ticker) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono"
        style={{ background: "rgba(255,255,255,0.05)", color: "var(--dim)", border: "1px solid rgba(255,255,255,0.08)" }}>
        <Lock size={8} /> Private
      </span>
    );
  }

  if (loading || !quote) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono animate-pulse"
        style={{ background: "rgba(255,255,255,0.05)", color: "var(--muted)", border: "1px solid rgba(255,255,255,0.08)" }}>
        {ticker} ···
      </span>
    );
  }

  if (quote.error || quote.price === null) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono"
        style={{ background: "rgba(255,255,255,0.05)", color: "var(--muted)", border: "1px solid rgba(255,255,255,0.08)" }}>
        {ticker} N/A
      </span>
    );
  }

  const up = (quote.changePercent ?? 0) > 0;
  const dn = (quote.changePercent ?? 0) < 0;
  const Icon = up ? TrendingUp : dn ? TrendingDown : Minus;
  const sign = up ? "+" : "";

  const style = up
    ? { background: "rgba(52,211,153,0.15)", border: "1px solid rgba(52,211,153,0.35)", color: "#34d399" }
    : dn
    ? { background: "rgba(248,113,113,0.15)", border: "1px solid rgba(248,113,113,0.35)", color: "#f87171" }
    : { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "#94a3b8" };

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium" style={style}>
      <Icon size={9} />
      <span className="text-slate-300">{ticker}</span>
      <span>{quote.price.toFixed(2)}</span>
      {quote.changePercent !== null && (
        <span className="text-[9px]">{sign}{quote.changePercent.toFixed(2)}%</span>
      )}
    </span>
  );
}
