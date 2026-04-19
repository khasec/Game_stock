"use client";

import { useEffect, useState, useCallback } from "react";
import { RefreshCw, Activity, Gamepad2, AlertCircle, LayoutGrid, List } from "lucide-react";
import { Game, StockQuote, ReleaseWindow, ViewMode } from "@/types";
import GameCard from "@/components/GameCard";
import ReleaseFilter from "@/components/ReleaseFilter";
import Timeline from "@/components/Timeline";
import GameModal from "@/components/GameModal";

const STOCK_REFRESH_MS  = 15 * 60 * 1000;   // 15 min
const GAMES_REFRESH_MS  = 6 * 60 * 60 * 1000; // 6 h

export default function Home() {
  const [games, setGames] = useState<Game[]>([]);
  const [quotes, setQuotes] = useState<Record<string, StockQuote>>({});
  const [gamesLoading, setGamesLoading] = useState(true);
  const [stocksLoading, setStocksLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [releaseWindow, setReleaseWindow] = useState<ReleaseWindow>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("timeline");
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [nextStockRefresh, setNextStockRefresh] = useState<Date | null>(null);

  const today = new Date();

  const fetchGames = useCallback(async (w: ReleaseWindow) => {
    setGamesLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/games?window=${w}`);
      const data = await res.json() as { games?: Game[]; error?: string };
      if (data.error) throw new Error(data.error);
      const fetched = data.games ?? [];
      setGames(fetched);
      setLastRefresh(new Date());
      return fetched;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return [];
    } finally {
      setGamesLoading(false);
    }
  }, []);

  const fetchStocks = useCallback(async (gameList: Game[]) => {
    const tickers = [...new Set(
      gameList.flatMap(g => g.publishers.map(p => p.ticker).filter(Boolean) as string[])
    )];
    if (!tickers.length) return;
    setStocksLoading(true);
    try {
      const res = await fetch(`/api/stocks?tickers=${tickers.join(",")}`);
      const data = await res.json() as { quotes?: Record<string, StockQuote> };
      if (data.quotes) {
        setQuotes(prev => ({ ...prev, ...data.quotes }));
        setNextStockRefresh(new Date(Date.now() + STOCK_REFRESH_MS));
      }
    } finally {
      setStocksLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchGames(releaseWindow).then(g => fetchStocks(g));
  }, [releaseWindow, fetchGames, fetchStocks]);

  // Auto-refresh stocks every 15 min
  useEffect(() => {
    const id = setInterval(() => {
      if (games.length > 0) fetchStocks(games);
    }, STOCK_REFRESH_MS);
    return () => clearInterval(id);
  }, [games, fetchStocks]);

  // Auto-refresh games every 6 hours
  useEffect(() => {
    const id = setInterval(() => {
      fetchGames(releaseWindow).then(g => fetchStocks(g));
    }, GAMES_REFRESH_MS);
    return () => clearInterval(id);
  }, [releaseWindow, fetchGames, fetchStocks]);

  const handleRefresh = () => fetchGames(releaseWindow).then(g => fetchStocks(g));

  const isUpcoming = (g: Game) => !!g.released && new Date(g.released) > today;
  const recentGames   = games.filter(g => !isUpcoming(g));
  const upcomingGames = games.filter(g => isUpcoming(g));
  const visibleGames  = releaseWindow === "recent" ? recentGames : releaseWindow === "upcoming" ? upcomingGames : games;

  const liveQuotes = Object.entries(quotes).filter(([, q]) => q.price !== null);

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)", color: "var(--text)" }}>

      {/* ── Header ── */}
      <header className="sticky top-0 z-20 border-b backdrop-blur-md" style={{ background: "rgba(7,8,12,0.92)", borderColor: "var(--border)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">

          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30">
              <Gamepad2 size={15} className="text-blue-400" />
            </div>
            <div>
              <span className="font-semibold text-sm tracking-wide text-slate-100">GAME MARKET</span>
              <span className="ml-1.5 text-[10px] font-mono text-slate-500 tracking-widest">TRACKER</span>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {lastRefresh && (
              <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                LIVE · {lastRefresh.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                {nextStockRefresh && (
                  <span className="text-slate-600 ml-1">
                    stocks @ {nextStockRefresh.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                )}
              </div>
            )}

            {/* View toggle */}
            <div className="flex rounded-lg border p-0.5 gap-0.5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              {([["timeline", List], ["grid", LayoutGrid]] as const).map(([mode, Icon]) => (
                <button key={mode} onClick={() => setViewMode(mode as ViewMode)}
                  className={`p-1.5 rounded transition-all ${viewMode === mode ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-300"}`}
                  title={`${mode} view`}>
                  <Icon size={13} />
                </button>
              ))}
            </div>

            <button onClick={handleRefresh} disabled={gamesLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all disabled:opacity-40"
              style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}>
              <RefreshCw size={12} className={gamesLoading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      {/* ── Ticker Strip ── */}
      {liveQuotes.length > 0 && (
        <div className="border-b overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex items-center gap-1 overflow-x-auto">
            <Activity size={11} className="text-slate-600 shrink-0 mr-1" />
            {liveQuotes.map(([ticker, q]) => {
              const up = (q.changePercent ?? 0) > 0;
              const dn = (q.changePercent ?? 0) < 0;
              return (
                <span key={ticker} className="shrink-0 inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono border"
                  style={{
                    background: up ? "rgba(34,197,94,0.08)" : dn ? "rgba(239,68,68,0.08)" : "rgba(255,255,255,0.03)",
                    borderColor: up ? "rgba(34,197,94,0.2)" : dn ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.06)",
                    color: up ? "#4ade80" : dn ? "#f87171" : "#94a3b8",
                  }}>
                  <span className="text-slate-400">{ticker}</span>
                  <span>{q.price?.toFixed(2)}</span>
                  {q.changePercent !== null && (
                    <span className="text-[10px]">{q.changePercent > 0 ? "+" : ""}{q.changePercent.toFixed(2)}%</span>
                  )}
                </span>
              );
            })}
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "RELEASED", sub: "last 30 days", count: recentGames.length, color: "#34d399" },
            { label: "UPCOMING", sub: "next 30 days", count: upcomingGames.length, color: "#22d3ee" },
            { label: "TRACKED",  sub: "public publishers", count: games.length, color: "#818cf8" },
          ].map(({ label, sub, count, color }) => (
            <div key={label} className="card rounded-xl p-4">
              <div className="text-[10px] font-mono tracking-widest mb-1" style={{ color: "var(--muted)" }}>{label}</div>
              <div className="text-2xl font-bold tabular-nums" style={{ color }}>{count}</div>
              <div className="text-[10px] mt-0.5" style={{ color: "var(--muted)" }}>{sub}</div>
            </div>
          ))}
        </div>

        {/* Filter */}
        <ReleaseFilter value={releaseWindow} onChange={setReleaseWindow}
          counts={{ recent: recentGames.length, upcoming: upcomingGames.length, all: games.length }} />

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-900/50 bg-red-950/30 p-4 text-sm text-red-300">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <div>
              <strong>Failed to load:</strong> {error}
              <p className="text-xs text-red-400/70 mt-0.5">Check RAWG_API_KEY in .env.local</p>
            </div>
          </div>
        )}

        {/* Skeleton */}
        {gamesLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card rounded-xl overflow-hidden animate-pulse">
                <div className="h-40 bg-white/[0.03]" />
                <div className="p-4 space-y-2.5">
                  <div className="h-3.5 bg-white/[0.04] rounded w-3/4" />
                  <div className="h-3 bg-white/[0.03] rounded w-1/2" />
                  <div className="h-5 bg-white/[0.03] rounded w-1/3 mt-3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Grid */}
        {!gamesLoading && visibleGames.length > 0 && viewMode === "grid" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {visibleGames.map(game => (
              <GameCard key={game.id} game={game} quotes={quotes}
                stocksLoading={stocksLoading} isUpcoming={isUpcoming(game)}
                onClick={() => setSelectedGame(game)} />
            ))}
          </div>
        )}

        {/* Timeline */}
        {!gamesLoading && visibleGames.length > 0 && viewMode === "timeline" && (
          <Timeline games={visibleGames} quotes={quotes}
            stocksLoading={stocksLoading} onGameClick={setSelectedGame} />
        )}

        {/* Empty */}
        {!gamesLoading && !error && visibleGames.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-600">
            <Gamepad2 size={36} />
            <p className="text-sm font-mono tracking-wide">NO GAMES IN THIS WINDOW</p>
          </div>
        )}
      </main>

      {selectedGame && (
        <GameModal game={selectedGame} quotes={quotes} onClose={() => setSelectedGame(null)} />
      )}
    </div>
  );
}
