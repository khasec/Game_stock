export interface Publisher {
  name: string;
  ticker: string | null;
  exchange: string | null;
  displayName: string;
}

export interface SteamReview {
  score: number;                     // 1-9 (Valve's review_score)
  scoreDesc: string;                 // e.g. "Very Positive"
  totalPositive: number;
  totalReviews: number;
  positivePercent: number;
}

export interface Game {
  id: number;
  name: string;
  slug: string;
  released: string | null;           // ISO date string, null if TBA
  backgroundImage: string | null;
  rating: number;
  ratingsCount: number;
  publishers: Publisher[];
  genres: string[];
  platforms: string[];
  metacritic: number | null;
  steamAppId: number | null;
  steamReview: SteamReview | null;
  description: string | null;
}

export interface ChartPoint {
  date: string;   // "YYYY-MM-DD"
  close: number;
}

export type ChartRange = "1W" | "1M" | "3M" | "6M" | "1Y";

export type ViewMode = "grid" | "timeline";

export interface StockQuote {
  ticker: string;
  price: number | null;
  change: number | null;             // absolute change
  changePercent: number | null;      // percent change (e.g. 2.5 for +2.5%)
  currency: string;
  fetchedAt: number;                 // Unix ms timestamp
  error?: string;
}

export interface CacheEntry<T> {
  data: T;
  cachedAt: number;                  // Unix ms timestamp
}

export type ReleaseWindow = "recent" | "upcoming" | "all";
