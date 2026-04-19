"use client";

import { useEffect } from "react";
import Image from "next/image";
import { X, Calendar, Star, Gamepad2, ExternalLink, Monitor } from "lucide-react";
import { Game, StockQuote } from "@/types";
import TickerBadge from "./TickerBadge";
import StockChart from "./StockChart";

interface Props {
  game: Game;
  quotes: Record<string, StockQuote>;
  onClose: () => void;
}

function McBlock({ score }: { score: number }) {
  const [bg, border, color] =
    score >= 75 ? ["rgba(34,197,94,0.12)",  "rgba(34,197,94,0.3)",  "#4ade80"] :
    score >= 50 ? ["rgba(234,179,8,0.12)",  "rgba(234,179,8,0.3)",  "#facc15"] :
                  ["rgba(239,68,68,0.12)",  "rgba(239,68,68,0.3)",  "#f87171"];
  return (
    <div className="flex flex-col items-center justify-center w-16 h-16 rounded-xl border shrink-0"
      style={{ background: bg, borderColor: border }}>
      <span className="text-2xl font-bold font-mono leading-none" style={{ color }}>{score}</span>
      <span className="text-[9px] uppercase tracking-widest mt-0.5 font-mono opacity-60" style={{ color }}>Metacritic</span>
    </div>
  );
}

function SteamBlock({ scoreDesc, positivePercent, totalReviews }: {
  scoreDesc: string; positivePercent: number; totalReviews: number;
}) {
  const color = positivePercent >= 80 ? "#38bdf8" : positivePercent >= 60 ? "#facc15" : "#f87171";
  return (
    <div className="flex items-center gap-2.5 text-sm">
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 fill-slate-500">
        <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.003.187.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.029 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.252 0-2.265-1.014-2.265-2.265z"/>
      </svg>
      <span className="font-semibold" style={{ color }}>{scoreDesc}</span>
      <span className="text-slate-500">·</span>
      <span className="font-mono text-sm" style={{ color }}>{positivePercent}%</span>
      <span className="text-slate-600 text-xs font-mono">({totalReviews.toLocaleString()})</span>
    </div>
  );
}

export default function GameModal({ game, quotes, onClose }: Props) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  const isUpcoming = !!game.released && new Date(game.released) > new Date();
  const releaseFmt  = game.released
    ? new Date(game.released).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
    : "TBA";

  const primaryPub    = game.publishers[0] ?? null;
  const primaryTicker = primaryPub?.ticker ?? null;
  const primaryQuote  = primaryTicker ? (quotes[primaryTicker] ?? null) : null;
  const steamUrl      = game.steamAppId ? `https://store.steampowered.com/app/${game.steamAppId}` : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border shadow-2xl"
        style={{ background: "#0e1017", borderColor: "rgba(255,255,255,0.1)", boxShadow: "0 32px 80px rgba(0,0,0,0.8)" }}>

        {/* Banner */}
        <div className="relative h-48 w-full rounded-t-2xl overflow-hidden bg-white/[0.03]">
          {game.backgroundImage
            ? <Image src={game.backgroundImage} alt={game.name} fill className="object-cover opacity-70" unoptimized />
            : <div className="absolute inset-0 flex items-center justify-center"><Gamepad2 size={48} className="text-slate-700" /></div>}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e1017] via-[#0e1017]/50 to-transparent" />

          <button onClick={onClose}
            className="absolute top-3 right-3 p-1.5 rounded-lg border transition-all"
            style={{ background: "rgba(14,16,23,0.8)", borderColor: "rgba(255,255,255,0.1)" }}>
            <X size={14} className="text-slate-400" />
          </button>

          <div className="absolute bottom-0 left-0 p-5">
            <span className="inline-block mb-1.5 px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-widest border"
              style={isUpcoming
                ? { background: "rgba(56,189,248,0.15)", borderColor: "rgba(56,189,248,0.3)", color: "#7dd3fc" }
                : { background: "rgba(255,255,255,0.06)", borderColor: "rgba(255,255,255,0.1)", color: "#64748b" }}>
              {isUpcoming ? "UPCOMING" : "RELEASED"}
            </span>
            <h2 className="text-xl font-bold text-white leading-tight">{game.name}</h2>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5">

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-3">
            {game.metacritic !== null && <McBlock score={game.metacritic} />}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-sm font-mono" style={{ color: "var(--muted)" }}>
                <Calendar size={12} />
                {releaseFmt}
              </div>
              {game.rating > 0 && (
                <div className="flex items-center gap-1 text-amber-400 text-sm font-mono">
                  <Star size={11} fill="currentColor" />
                  {game.rating.toFixed(1)}
                  <span className="text-slate-600">({game.ratingsCount.toLocaleString()})</span>
                </div>
              )}
              {steamUrl && (
                <a href={steamUrl} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs font-mono transition-colors"
                  style={{ color: "var(--muted)" }}
                  onMouseEnter={e => (e.currentTarget.style.color = "#38bdf8")}
                  onMouseLeave={e => (e.currentTarget.style.color = "var(--muted)")}>
                  <ExternalLink size={10} /> STEAM PAGE
                </a>
              )}
            </div>
          </div>

          {/* Steam reviews */}
          {game.steamReview && (
            <SteamBlock scoreDesc={game.steamReview.scoreDesc}
              positivePercent={game.steamReview.positivePercent}
              totalReviews={game.steamReview.totalReviews} />
          )}

          {/* Divider */}
          <div className="border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }} />

          {/* Genres + Platforms */}
          <div className="flex flex-wrap gap-1.5">
            {game.genres.map(g => (
              <span key={g} className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wide border"
                style={{ background: "rgba(99,102,241,0.1)", borderColor: "rgba(99,102,241,0.2)", color: "#a5b4fc" }}>{g}</span>
            ))}
            {game.platforms.slice(0, 6).map(p => (
              <span key={p} className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border"
                style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.08)", color: "#475569" }}>
                <Monitor size={8} />{p}
              </span>
            ))}
          </div>

          {/* Description */}
          {game.description && (
            <p className="text-sm leading-relaxed line-clamp-4" style={{ color: "var(--muted)" }}>
              {game.description}
            </p>
          )}

          {/* Publishers */}
          {game.publishers.length > 0 && (
            <div>
              <div className="text-[9px] font-mono uppercase tracking-widest mb-2" style={{ color: "#334155" }}>
                PUBLISHERS
              </div>
              <div className="flex flex-wrap gap-2">
                {game.publishers.map(p => (
                  <div key={p.name} className="flex items-center gap-2 px-3 py-2 rounded-lg border"
                    style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.07)" }}>
                    <span className="text-sm text-slate-300">{p.displayName}</span>
                    <TickerBadge ticker={p.ticker} quote={p.ticker ? (quotes[p.ticker] ?? null) : null} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stock chart */}
          {primaryTicker && (
            <div className="rounded-xl border p-4"
              style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.07)" }}>
              <StockChart ticker={primaryTicker} quote={primaryQuote} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
