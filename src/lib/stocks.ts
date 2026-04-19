import { StockQuote } from "@/types";
import { getCachedStock, setCachedStock } from "./cache";

// ── Finnhub (US exchanges, official, fast) ────────────────────────────────────

interface FinnhubQuote {
  c: number; d: number; dp: number; error?: string;
}

async function fetchFinnhub(ticker: string): Promise<StockQuote | null> {
  const key = process.env.FINNHUB_API_KEY;
  if (!key) return null;

  const res = await fetch(
    `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(ticker)}&token=${key}`,
    { next: { revalidate: 0 } }
  );
  if (!res.ok) return null;

  const q = await res.json() as FinnhubQuote;
  if (q.error || !q.c) return null; // error or unknown ticker

  return {
    ticker, price: q.c, change: q.d, changePercent: q.dp,
    currency: "USD", fetchedAt: Date.now(),
  };
}

// ── Yahoo Finance (all exchanges, no key, universal fallback) ─────────────────

interface YahooChartMeta {
  regularMarketPrice: number;
  previousClose?: number;
  chartPreviousClose?: number;
  currency?: string;
}

async function fetchYahoo(ticker: string): Promise<StockQuote | null> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}`,
      {
        headers: { "User-Agent": "Mozilla/5.0" },
        next: { revalidate: 0 },
      }
    );
    if (!res.ok) return null;

    const data = await res.json() as { chart: { result?: { meta: YahooChartMeta }[] } };
    const meta = data?.chart?.result?.[0]?.meta;
    if (!meta?.regularMarketPrice) return null;

    const price = meta.regularMarketPrice;
    const prev = meta.previousClose ?? meta.chartPreviousClose ?? price;
    const change = parseFloat((price - prev).toFixed(4));
    const changePercent = parseFloat(((change / prev) * 100).toFixed(4));

    return {
      ticker, price, change, changePercent,
      currency: meta.currency ?? "USD",
      fetchedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

async function fetchQuote(ticker: string): Promise<StockQuote> {
  // Try Finnhub first (US stocks, more reliable)
  const finnhub = await fetchFinnhub(ticker);
  if (finnhub) return finnhub;

  // Fall back to Yahoo Finance (European/Asian/all other exchanges)
  const yahoo = await fetchYahoo(ticker);
  if (yahoo) return yahoo;

  return { ticker, price: null, change: null, changePercent: null, currency: "USD", fetchedAt: Date.now(), error: "No data" };
}

export async function getStockQuotes(tickers: string[]): Promise<Record<string, StockQuote>> {
  const unique = [...new Set(tickers)];
  const result: Record<string, StockQuote> = {};
  const uncached: string[] = [];

  for (const ticker of unique) {
    const cached = getCachedStock<StockQuote>(ticker);
    if (cached) result[ticker] = cached;
    else uncached.push(ticker);
  }

  const fetched = await Promise.all(uncached.map(fetchQuote));
  for (const quote of fetched) {
    setCachedStock(quote.ticker, quote);
    result[quote.ticker] = quote;
  }

  return result;
}
