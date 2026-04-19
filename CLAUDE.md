# Game Launch & Market Tracker

A Next.js dashboard showing recently released and upcoming video games alongside real-time stock data for their parent publishers.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Lucide React
- **Game Data**: RAWG Video Games API
- **Stock Data**: Alpha Vantage API
- **Cache**: Local JSON file (`cache/data.json`) to respect rate limits

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your keys:

```
RAWG_API_KEY=your_rawg_key_here
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key_here
```

- RAWG free tier: https://rawg.io/apidocs
- Alpha Vantage free tier: https://www.alphavantage.co/support/#api-key

## Development

```bash
npm install
npm run dev        # Start dev server on http://localhost:3000
```

## Build & Production

```bash
npm run build      # Build for production
npm run start      # Start production server
```

## Type Checking & Linting

```bash
npm run lint       # ESLint
npx tsc --noEmit   # TypeScript type check
```

## Cache

Game and stock data is cached in `cache/data.json`. The cache TTL is:
- **Stock prices**: 15 minutes
- **Game data**: 6 hours

Delete `cache/data.json` to force a full refresh.

## Publisher Ticker Mapping

See `src/lib/publisherTickers.ts` for the mapping of publisher names to stock tickers. Private companies display "Private" in the UI.

## Key Files

```
src/
  app/
    page.tsx              # Main dashboard page
    api/
      games/route.ts      # RAWG game data endpoint
      stocks/route.ts     # Stock price endpoint
  lib/
    publisherTickers.ts   # Publisher to ticker mapping (top 20+ publishers)
    cache.ts              # JSON file cache helpers
    rawg.ts               # RAWG API client
    stocks.ts             # Alpha Vantage client
  components/
    GameCard.tsx          # Individual game card
    TickerBadge.tsx       # Live stock ticker badge
    ReleaseFilter.tsx     # Past/upcoming release window filter
cache/
  data.json               # Auto-generated cache file (gitignored)
```
