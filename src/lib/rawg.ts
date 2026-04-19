import { Game, Publisher } from "@/types";
import { getPublisherInfo } from "./publisherTickers";
import { fetchSteamReview } from "./steam";

const BASE = "https://api.rawg.io/api";
const STEAM_STORE_ID = 1;

function apiKey(): string {
  const key = process.env.RAWG_API_KEY;
  if (!key) throw new Error("RAWG_API_KEY is not set");
  return key;
}

function isoDate(d: Date): string {
  return d.toISOString().split("T")[0];
}

interface RawgPublisher {
  id: number;
  name: string;
  slug: string;
}

// Shape returned by /games/{id}/stores (flat store_id, not nested)
interface RawgStoreEntry {
  id: number;
  game_id: number;
  store_id: number;
  url: string;
}

interface RawgGameDetail {
  id: number;
  name: string;
  slug: string;
  released: string | null;
  background_image: string | null;
  rating: number;
  ratings_count: number;
  publishers?: RawgPublisher[];
  genres?: { id: number; name: string }[];
  platforms?: { platform: { id: number; name: string } }[];
  metacritic: number | null;
  stores?: { store: { id: number; slug: string } }[];
  description_raw?: string;
}

interface RawgStoresResponse {
  results: RawgStoreEntry[];
}

async function fetchDetail(gameId: number): Promise<RawgGameDetail | null> {
  const url = `${BASE}/games/${gameId}?key=${apiKey()}`;
  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) return null;
  return res.json() as Promise<RawgGameDetail>;
}

async function fetchSteamAppId(gameId: number): Promise<number | null> {
  const url = `${BASE}/games/${gameId}/stores?key=${apiKey()}`;
  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) return null;
  const data = await res.json() as RawgStoresResponse;
  const steamEntry = data.results?.find((s) => s.store_id === STEAM_STORE_ID);
  if (!steamEntry?.url) return null;
  const match = steamEntry.url.match(/\/app\/(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

async function enrichGame(rawId: number, base: Partial<RawgGameDetail>): Promise<Game> {
  const detail = await fetchDetail(rawId);
  const d = detail ?? (base as RawgGameDetail);

  const publishers: Publisher[] = (d.publishers ?? []).map((p) => {
    const info = getPublisherInfo(p.name);
    return { name: p.name, ticker: info.ticker, exchange: info.exchange, displayName: info.displayName };
  });

  // Check if Steam store is listed in the detail response
  const hasSteam = d.stores?.some((s) => s.store.id === STEAM_STORE_ID) ?? false;
  let steamAppId: number | null = null;
  let steamReview = null;

  if (hasSteam) {
    steamAppId = await fetchSteamAppId(rawId);
    if (steamAppId) {
      steamReview = await fetchSteamReview(steamAppId);
    }
  }

  return {
    id: d.id,
    name: d.name,
    slug: d.slug,
    released: d.released ?? null,
    backgroundImage: d.background_image ?? null,
    rating: d.rating,
    ratingsCount: d.ratings_count,
    publishers,
    genres: (d.genres ?? []).map((g) => g.name),
    platforms: (d.platforms ?? []).map((p) => p.platform.name),
    metacritic: d.metacritic ?? null,
    steamAppId,
    steamReview,
    description: d.description_raw?.trim() || null,
  };
}

interface RawgListGame {
  id: number;
  name: string;
  slug: string;
  released: string | null;
  background_image: string | null;
  rating: number;
  ratings_count: number;
}

async function fetchAllGames(params: Record<string, string>): Promise<RawgListGame[]> {
  const all: RawgListGame[] = [];
  let page = 1;
  const MAX_PAGES = 5; // cap at 200 games to avoid excessive API calls

  while (page <= MAX_PAGES) {
    const url = new URL(`${BASE}/games`);
    url.searchParams.set("key", apiKey());
    url.searchParams.set("page_size", "40");
    url.searchParams.set("page", String(page));
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

    const res = await fetch(url.toString(), { next: { revalidate: 0 } });
    if (!res.ok) throw new Error(`RAWG error ${res.status}: ${await res.text()}`);

    const json = await res.json() as { results: RawgListGame[]; next: string | null };
    const results = (json.results ?? []).filter(Boolean);
    all.push(...results);

    if (!json.next) break; // no more pages
    page++;
  }

  return all;
}

function hasPublicPublisher(game: Game): boolean {
  return game.publishers.some((p) => p.ticker !== null);
}

export async function fetchRecentGames(): Promise<Game[]> {
  const today = new Date();
  const past = new Date(today);
  past.setDate(past.getDate() - 30);

  const list = await fetchAllGames({
    dates: `${isoDate(past)},${isoDate(today)}`,
    ordering: "-released",
  });

  const games = await Promise.all(list.map((g) => enrichGame(g.id, g)));
  return games.filter(hasPublicPublisher);
}

export async function fetchUpcomingGames(): Promise<Game[]> {
  const today = new Date();
  const future = new Date(today);
  future.setDate(future.getDate() + 30);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const list = await fetchAllGames({
    dates: `${isoDate(tomorrow)},${isoDate(future)}`,
    ordering: "released",
  });

  const games = await Promise.all(list.map((g) => enrichGame(g.id, g)));
  return games.filter(hasPublicPublisher);
}
