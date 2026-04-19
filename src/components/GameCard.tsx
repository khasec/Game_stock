"use client";

import Image from "next/image";
import { Calendar, Gamepad2 } from "lucide-react";
import { Game, StockQuote } from "@/types";
import TickerBadge from "./TickerBadge";

interface Props {
  game: Game;
  quotes: Record<string, StockQuote>;
  stocksLoading: boolean;
  isUpcoming: boolean;
  onClick: () => void;
}

function fmtDate(d: string | null) {
  if (!d) return "TBA";
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function McBadge({ score }: { score: number }) {
  const [bg, tc] = score >= 75 ? ["#14532d", "#4ade80"] : score >= 50 ? ["#713f12", "#fbbf24"] : ["#7f1d1d", "#f87171"];
  return (
    <div className="flex flex-col items-center justify-center w-10 h-10 rounded-lg shrink-0 font-mono"
      style={{ background: bg, border: `1px solid ${tc}40` }} title="Metacritic">
      <span className="text-sm font-bold leading-none" style={{ color: tc }}>{score}</span>
      <span className="text-[8px] opacity-60 mt-0.5" style={{ color: tc }}>MC</span>
    </div>
  );
}

export default function GameCard({ game, quotes, stocksLoading, isUpcoming, onClick }: Props) {
  const pub    = game.publishers[0] ?? null;
  const ticker = pub?.ticker ?? null;
  const quote  = ticker ? (quotes[ticker] ?? null) : null;

  return (
    <article onClick={onClick} className="card group flex flex-col rounded-xl overflow-hidden cursor-pointer">
      {/* Cover */}
      <div className="relative h-40 w-full overflow-hidden" style={{ background: "#0d1929" }}>
        {game.backgroundImage
          ? <Image src={game.backgroundImage} alt={game.name} fill
              sizes="(max-width:640px)100vw,(max-width:1024px)50vw,33vw"
              className="object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300" unoptimized />
          : <div className="absolute inset-0 flex items-center justify-center">
              <Gamepad2 size={32} className="text-slate-600" />
            </div>}
        <div className="absolute inset-0 bg-gradient-to-t from-[#141f2e] via-transparent to-transparent" />

        {/* Status */}
        <div className="absolute top-2 left-2">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
            style={isUpcoming
              ? { background: "rgba(34,211,238,0.2)", color: "#22d3ee", border: "1px solid rgba(34,211,238,0.4)" }
              : { background: "rgba(52,211,153,0.15)", color: "#34d399", border: "1px solid rgba(52,211,153,0.3)" }}>
            {isUpcoming ? "Upcoming" : "Released"}
          </span>
        </div>

        {/* MC */}
        {game.metacritic !== null && (
          <div className="absolute top-2 right-2"><McBadge score={game.metacritic} /></div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4 gap-2.5">
        <h3 className="font-semibold text-slate-100 text-sm leading-snug line-clamp-2">{game.name}</h3>

        <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--muted)" }}>
          <Calendar size={11} className="shrink-0" />
          {fmtDate(game.released)}
        </div>

        {game.steamReview && (
          <span className="text-xs font-medium" style={{
            color: game.steamReview.positivePercent >= 80 ? "#38bdf8" :
                   game.steamReview.positivePercent >= 60 ? "#fbbf24" : "#f87171"
          }}>
            ★ {game.steamReview.scoreDesc} · {game.steamReview.positivePercent}%
          </span>
        )}

        {game.genres.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {game.genres.slice(0, 3).map(g => (
              <span key={g} className="px-1.5 py-0.5 rounded text-[10px]"
                style={{ background: "rgba(59,130,246,0.1)", color: "#93c5fd", border: "1px solid rgba(59,130,246,0.2)" }}>{g}</span>
            ))}
          </div>
        )}

        <div className="flex-1" />

        <div className="flex items-center justify-between gap-2 pt-2.5 border-t" style={{ borderColor: "var(--border)" }}>
          <span className="text-xs truncate max-w-[110px]" style={{ color: "var(--muted)" }} title={pub?.displayName}>
            {pub?.displayName ?? "Unknown"}
          </span>
          <TickerBadge ticker={ticker} quote={quote} loading={stocksLoading && !!ticker} />
        </div>
      </div>
    </article>
  );
}
