"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Gamepad2 } from "lucide-react";
import { Game, StockQuote } from "@/types";
import TickerBadge from "./TickerBadge";

interface Props {
  games: Game[];
  quotes: Record<string, StockQuote>;
  stocksLoading: boolean;
  onGameClick: (game: Game) => void;
}

function groupByDate(games: Game[]): [string, Game[]][] {
  const map = new Map<string, Game[]>();
  for (const g of games) {
    const key = g.released ?? "TBA";
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(g);
  }
  // Sort: TBA last, rest ascending
  return [...map.entries()].sort(([a], [b]) => {
    if (a === "TBA") return 1;
    if (b === "TBA") return -1;
    return a < b ? -1 : 1;
  });
}

function fmtDay(dateStr: string) {
  if (dateStr === "TBA") return { top: "TBA", bottom: "unconfirmed" };
  const d = new Date(dateStr);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  const top = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const bottom =
    diff === 0  ? "TODAY" :
    diff === 1  ? "tomorrow" :
    diff === -1 ? "yesterday" :
    diff > 0    ? `in ${diff}d` :
                  `${Math.abs(diff)}d ago`;
  return { top, bottom };
}

function GameTile({ game, quotes, stocksLoading, onClick }: {
  game: Game; quotes: Record<string, StockQuote>; stocksLoading: boolean; onClick: () => void;
}) {
  const pub    = game.publishers[0] ?? null;
  const ticker = pub?.ticker ?? null;
  const quote  = ticker ? (quotes[ticker] ?? null) : null;
  const up     = (quote?.changePercent ?? 0) > 0;
  const dn     = (quote?.changePercent ?? 0) < 0;

  return (
    <button onClick={onClick}
      className="group w-full flex flex-col rounded-xl overflow-hidden text-left transition-all duration-150"
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.borderColor = "rgba(59,130,246,0.5)";
        (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 20px rgba(59,130,246,0.15)";
        (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
        (e.currentTarget as HTMLElement).style.boxShadow = "0 2px 8px rgba(0,0,0,0.3)";
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
      }}>
      {/* Thumbnail */}
      <div className="relative h-24 w-full overflow-hidden" style={{ background: "#0d1929" }}>
        {game.backgroundImage
          ? <Image src={game.backgroundImage} alt={game.name} fill
              className="object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-200" unoptimized />
          : <div className="absolute inset-0 flex items-center justify-center">
              <Gamepad2 size={20} className="text-slate-600" />
            </div>}
        <div className="absolute inset-0 bg-gradient-to-t from-[#141f2e]/90 to-transparent" />
      </div>

      {/* Info */}
      <div className="px-2.5 py-2 space-y-1.5">
        <p className="text-xs font-semibold text-slate-100 leading-tight line-clamp-2">{game.name}</p>

        <div className="flex items-center justify-between gap-1">
          {game.metacritic !== null ? (
            <span className="text-[10px] font-bold font-mono px-1 rounded"
              style={{
                color:  game.metacritic >= 75 ? "#4ade80" : game.metacritic >= 50 ? "#fbbf24" : "#f87171",
                background: game.metacritic >= 75 ? "#14532d" : game.metacritic >= 50 ? "#713f12" : "#7f1d1d",
              }}>MC {game.metacritic}</span>
          ) : <span />}
          {game.steamReview && (
            <span className="text-[10px] font-mono" style={{
              color: game.steamReview.positivePercent >= 80 ? "#38bdf8" :
                     game.steamReview.positivePercent >= 60 ? "#fbbf24" : "#f87171"
            }}>★{game.steamReview.positivePercent}%</span>
          )}
        </div>

        {ticker && quote?.price != null ? (
          <div className="flex items-center gap-1 text-[10px] font-mono pt-0.5">
            <span className="text-slate-400">{ticker}</span>
            <span className="font-bold" style={{ color: up ? "#4ade80" : dn ? "#f87171" : "#94a3b8" }}>
              {quote.price.toFixed(2)}
            </span>
            {quote.changePercent != null && (
              <span style={{ color: up ? "#4ade80" : dn ? "#f87171" : "#64748b" }}>
                {up ? "+" : ""}{quote.changePercent.toFixed(2)}%
              </span>
            )}
          </div>
        ) : ticker ? (
          <div className="text-[10px] font-mono" style={{ color: "var(--dim)" }}>
            {stocksLoading ? `${ticker} …` : `${ticker} —`}
          </div>
        ) : (
          <div className="text-[10px] font-mono" style={{ color: "var(--dim)" }}>private</div>
        )}
      </div>
    </button>
  );
}

const COL_W = 200; // px per date column

export default function Timeline({ games, quotes, stocksLoading, onGameClick }: Props) {
  const scrollRef  = useRef<HTMLDivElement>(null);
  const todayRef   = useRef<HTMLDivElement>(null);
  const dragging   = useRef(false);
  const startX     = useRef(0);
  const startLeft  = useRef(0);
  const moved      = useRef(0); // track how far we've dragged

  const today    = new Date(); today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split("T")[0];
  const groups   = groupByDate(games);

  // Scroll to today on mount
  useEffect(() => {
    if (todayRef.current && scrollRef.current) {
      const el = todayRef.current;
      const container = scrollRef.current;
      const offset = el.offsetLeft - container.clientWidth / 2 + COL_W / 2;
      container.scrollLeft = Math.max(0, offset);
    }
  }, [groups.length]);

  function onMouseDown(e: React.MouseEvent) {
    dragging.current = true;
    moved.current    = 0;
    startX.current   = e.pageX;
    startLeft.current = scrollRef.current?.scrollLeft ?? 0;
    if (scrollRef.current) scrollRef.current.style.cursor = "grabbing";
  }

  function onMouseMove(e: React.MouseEvent) {
    if (!dragging.current || !scrollRef.current) return;
    e.preventDefault();
    const dx = e.pageX - startX.current;
    moved.current = Math.abs(dx);
    scrollRef.current.scrollLeft = startLeft.current - dx;
  }

  function onMouseUp() {
    dragging.current = false;
    if (scrollRef.current) scrollRef.current.style.cursor = "grab";
  }

  // Suppress click on child elements if we dragged more than 5px
  function onClickCapture(e: React.MouseEvent) {
    if (moved.current > 5) e.stopPropagation();
  }

  if (groups.length === 0) return null;

  return (
    <div className="select-none">
      {/* Scrollable container */}
      <div ref={scrollRef}
        className="overflow-x-auto pb-4 -mx-4 px-4"
        style={{ scrollBehavior: "smooth", cursor: "grab", userSelect: "none" }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onClickCapture={onClickCapture}>
        <div className="relative inline-flex gap-0" style={{ minWidth: "max-content" }}>

          {/* Horizontal timeline rail */}
          <div className="absolute left-0 right-0 pointer-events-none z-0"
            style={{ top: 72, height: 2, background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.2) 5%, rgba(59,130,246,0.2) 95%, transparent)" }} />

          {groups.map(([date, dateGames], colIdx) => {
            const isToday = date === todayStr;
            const isPast  = date !== "TBA" && date < todayStr;
            const { top, bottom } = fmtDay(date);

            return (
              <div key={date} ref={isToday ? todayRef : undefined}
                className="relative flex flex-col items-center"
                style={{ width: COL_W, padding: "0 8px", opacity: isPast ? 0.75 : 1 }}>

                {/* Date header */}
                <div className="flex flex-col items-center mb-3 h-14 justify-end">
                  <span className="text-sm font-bold"
                    style={{ color: isToday ? "#60a5fa" : isPast ? "var(--muted)" : "var(--text)" }}>{top}</span>
                  <span className="text-[10px] font-mono uppercase tracking-wider mt-0.5"
                    style={{ color: isToday ? "#3b82f6" : "var(--dim)" }}>{bottom}</span>
                </div>

                {/* Dot on rail */}
                <div className="relative z-10 mb-4 flex flex-col items-center">
                  <div className="rounded-full"
                    style={{
                      width:  isToday ? 14 : 10,
                      height: isToday ? 14 : 10,
                      background: isToday ? "#3b82f6" : isPast ? "#1e3a5f" : "#22d3ee",
                      border: `2px solid ${isToday ? "#60a5fa" : isPast ? "#1e3a5f" : "#67e8f9"}`,
                      boxShadow: isToday ? "0 0 12px rgba(59,130,246,0.8)" : "none",
                    }} />
                  {/* Today vertical glow line */}
                  {isToday && (
                    <div className="absolute top-full w-px"
                      style={{ height: 9999, background: "linear-gradient(to bottom, rgba(59,130,246,0.4), transparent 120px)" }} />
                  )}
                </div>

                {/* Separator between cols */}
                {colIdx < groups.length - 1 && (
                  <div className="absolute right-0 top-16 bottom-0 w-px pointer-events-none"
                    style={{ background: "rgba(255,255,255,0.04)" }} />
                )}

                {/* Game tiles */}
                <div className="flex flex-col gap-2 w-full">
                  {dateGames.map(g => (
                    <GameTile key={g.id} game={g} quotes={quotes}
                      stocksLoading={stocksLoading} onClick={() => onGameClick(g)} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
