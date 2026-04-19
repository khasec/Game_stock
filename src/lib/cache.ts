import fs from "fs";
import path from "path";
import { CacheEntry } from "@/types";

const CACHE_FILE = path.join(process.cwd(), "cache", "data.json");

const STOCK_TTL_MS = 15 * 60 * 1000;   // 15 minutes
const GAMES_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

type CacheStore = {
  stocks: Record<string, CacheEntry<unknown>>;
  games: Record<string, CacheEntry<unknown>>;
};

function readStore(): CacheStore {
  try {
    const raw = fs.readFileSync(CACHE_FILE, "utf-8");
    return JSON.parse(raw) as CacheStore;
  } catch {
    return { stocks: {}, games: {} };
  }
}

function writeStore(store: CacheStore): void {
  const dir = path.dirname(CACHE_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(CACHE_FILE, JSON.stringify(store, null, 2), "utf-8");
}

export function getCachedStock<T>(ticker: string): T | null {
  const store = readStore();
  const entry = store.stocks[ticker] as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (Date.now() - entry.cachedAt > STOCK_TTL_MS) return null;
  return entry.data;
}

export function setCachedStock<T>(ticker: string, data: T): void {
  const store = readStore();
  store.stocks[ticker] = { data, cachedAt: Date.now() };
  writeStore(store);
}

export function getCachedGames<T>(key: string): T | null {
  const store = readStore();
  const entry = store.games[key] as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (Date.now() - entry.cachedAt > GAMES_TTL_MS) return null;
  return entry.data;
}

export function setCachedGames<T>(key: string, data: T): void {
  const store = readStore();
  store.games[key] = { data, cachedAt: Date.now() };
  writeStore(store);
}
