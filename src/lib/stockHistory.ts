import { ChartPoint, ChartRange } from "@/types";

const RANGE_MAP: Record<ChartRange, { range: string; interval: string }> = {
  "1W": { range: "5d",  interval: "1d" },
  "1M": { range: "1mo", interval: "1d" },
  "3M": { range: "3mo", interval: "1d" },
  "6M": { range: "6mo", interval: "1wk" },
  "1Y": { range: "1y",  interval: "1wk" },
};

interface YahooChartResponse {
  chart: {
    result?: {
      timestamp: number[];
      indicators: { quote: [{ close: (number | null)[] }] };
    }[];
  };
}

export async function fetchStockHistory(ticker: string, chartRange: ChartRange): Promise<ChartPoint[]> {
  const { range, interval } = RANGE_MAP[chartRange];
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=${interval}&range=${range}`;

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 0 },
    });
    if (!res.ok) return [];

    const data = await res.json() as YahooChartResponse;
    const result = data?.chart?.result?.[0];
    if (!result) return [];

    const timestamps = result.timestamp;
    const closes = result.indicators.quote[0].close;

    const points: ChartPoint[] = [];
    for (let i = 0; i < timestamps.length; i++) {
      const close = closes[i];
      if (close === null || close === undefined) continue;
      const date = new Date(timestamps[i] * 1000).toISOString().split("T")[0];
      points.push({ date, close: parseFloat(close.toFixed(2)) });
    }
    return points;
  } catch {
    return [];
  }
}
