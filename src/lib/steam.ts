import { SteamReview } from "@/types";

interface SteamReviewsResponse {
  success: number;
  query_summary?: {
    review_score: number;
    review_score_desc: string;
    total_positive: number;
    total_negative: number;
    total_reviews: number;
  };
}

export async function fetchSteamReview(appId: number): Promise<SteamReview | null> {
  try {
    const url = `https://store.steampowered.com/appreviews/${appId}?json=1&language=all&purchase_type=all`;
    const res = await fetch(url, { next: { revalidate: 0 } });
    if (!res.ok) return null;

    const data = await res.json() as SteamReviewsResponse;
    const s = data.query_summary;
    if (!s || s.total_reviews === 0) return null;

    return {
      score: s.review_score,
      scoreDesc: s.review_score_desc,
      totalPositive: s.total_positive,
      totalReviews: s.total_reviews,
      positivePercent: Math.round((s.total_positive / s.total_reviews) * 100),
    };
  } catch {
    return null;
  }
}
