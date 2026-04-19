import { NextRequest, NextResponse } from "next/server";
import { fetchStockHistory } from "@/lib/stockHistory";
import { ChartRange } from "@/types";

const VALID_RANGES: ChartRange[] = ["1W", "1M", "3M", "6M", "1Y"];

export async function GET(request: NextRequest) {
  const ticker = request.nextUrl.searchParams.get("ticker") ?? "";
  const range = (request.nextUrl.searchParams.get("range") ?? "1M") as ChartRange;

  if (!ticker) return NextResponse.json({ error: "ticker required" }, { status: 400 });
  if (!VALID_RANGES.includes(range)) return NextResponse.json({ error: "invalid range" }, { status: 400 });

  const points = await fetchStockHistory(ticker, range);
  return NextResponse.json({ ticker, range, points });
}
