import { NextRequest, NextResponse } from "next/server";
import { fetchRecentGames, fetchUpcomingGames } from "@/lib/rawg";
import { getCachedGames, setCachedGames } from "@/lib/cache";
import { Game } from "@/types";

export async function GET(request: NextRequest) {
  const window = request.nextUrl.searchParams.get("window") ?? "all";

  const cacheKey = `games_${window}`;
  const cached = getCachedGames<Game[]>(cacheKey);
  if (cached) {
    return NextResponse.json({ games: cached, cached: true });
  }

  try {
    let games: Game[] = [];

    if (window === "recent" || window === "all") {
      const recent = await fetchRecentGames();
      games = [...games, ...recent];
    }
    if (window === "upcoming" || window === "all") {
      const upcoming = await fetchUpcomingGames();
      games = [...games, ...upcoming];
    }

    // De-duplicate by id (in case a game falls in both windows)
    const seen = new Set<number>();
    games = games.filter((g) => {
      if (seen.has(g.id)) return false;
      seen.add(g.id);
      return true;
    });

    // Sort: upcoming first (ascending), then recent (descending)
    games.sort((a, b) => {
      if (!a.released && !b.released) return 0;
      if (!a.released) return -1;
      if (!b.released) return 1;
      return new Date(a.released).getTime() - new Date(b.released).getTime();
    });

    setCachedGames(cacheKey, games);
    return NextResponse.json({ games, cached: false });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
