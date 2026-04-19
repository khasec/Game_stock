/**
 * Run with:  node test-apis.mjs
 * Tests RAWG and Finnhub keys, prints a sample game + stock quote.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Load .env.local ───────────────────────────────────────────────────────────
const envPath = path.join(__dirname, ".env.local");
if (!fs.existsSync(envPath)) {
  console.error("❌  .env.local not found. Copy .env.example to .env.local and fill in your keys.");
  process.exit(1);
}

for (const line of fs.readFileSync(envPath, "utf-8").split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const [k, ...rest] = trimmed.split("=");
  process.env[k.trim()] = rest.join("=").trim();
}

const RAWG_KEY     = process.env.RAWG_API_KEY;
const FINNHUB_KEY  = process.env.FINNHUB_API_KEY;

console.log("\n━━━  Environment  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log(`RAWG_API_KEY    : ${RAWG_KEY    ? "✅  present (" + RAWG_KEY.slice(0,6)    + "…)" : "❌  MISSING"}`);
console.log(`FINNHUB_API_KEY : ${FINNHUB_KEY ? "✅  present (" + FINNHUB_KEY.slice(0,6) + "…)" : "❌  MISSING — get a free key at https://finnhub.io"}`);

if (!RAWG_KEY || !FINNHUB_KEY) {
  console.error("\n❌  Cannot continue — fill in both keys in .env.local");
  process.exit(1);
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function isoDate(d) {
  return d.toISOString().split("T")[0];
}

async function fetchJson(url, label) {
  console.log(`\n🌐  Fetching: ${label}`);
  console.log(`    ${url.replace(/key=[^&]+|token=[^&]+/g, (m) => m.split("=")[0] + "=<hidden>")}`);
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`HTTP ${res.status}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

// ── Test 1: RAWG recent games ─────────────────────────────────────────────────
console.log("\n━━━  Test 1: RAWG — recent releases (last 30 days)  ━━━━━━━━━━━");
try {
  const today  = new Date();
  const past30 = new Date(); past30.setDate(past30.getDate() - 30);
  const url = `https://api.rawg.io/api/games?key=${RAWG_KEY}&dates=${isoDate(past30)},${isoDate(today)}&ordering=-released&page_size=5`;
  const data = await fetchJson(url, "RAWG recent games");

  if (!data.results?.length) {
    console.log("⚠️   No results — key may be invalid");
  } else {
    console.log(`✅  ${data.count} total results. First 5:`);
    for (const g of data.results) {
      console.log(`    • ${g.name.padEnd(40)} released: ${g.released ?? "TBA"}`);
    }
    console.log(`\n🔍  Fetching publisher detail for: "${data.results[0].name}"`);
    const detail = await fetchJson(
      `https://api.rawg.io/api/games/${data.results[0].id}?key=${RAWG_KEY}`,
      "RAWG game detail"
    );
    const pubs = (detail.publishers ?? []).map(p => p.name).join(", ") || "(none listed)";
    console.log(`    Publishers: ${pubs}`);
  }
} catch (e) {
  console.error(`❌  RAWG error: ${e.message}`);
}

// ── Test 2: RAWG upcoming games ───────────────────────────────────────────────
console.log("\n━━━  Test 2: RAWG — upcoming releases (next 30 days)  ━━━━━━━━━");
try {
  const today  = new Date();
  const future = new Date(); future.setDate(future.getDate() + 30);
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const url = `https://api.rawg.io/api/games?key=${RAWG_KEY}&dates=${isoDate(tomorrow)},${isoDate(future)}&ordering=released&page_size=5`;
  const data = await fetchJson(url, "RAWG upcoming games");

  if (!data.results?.length) {
    console.log("⚠️   No upcoming results");
  } else {
    console.log(`✅  ${data.count} total upcoming. First 5:`);
    for (const g of data.results) {
      console.log(`    • ${g.name.padEnd(40)} releases: ${g.released ?? "TBA"}`);
    }
  }
} catch (e) {
  console.error(`❌  RAWG error: ${e.message}`);
}

// ── Test 3: Finnhub — single quote ────────────────────────────────────────────
console.log("\n━━━  Test 3: Finnhub — EA stock quote  ━━━━━━━━━━━━━━━━━━━━━━━");
try {
  const url = `https://finnhub.io/api/v1/quote?symbol=EA&token=${FINNHUB_KEY}`;
  const q = await fetchJson(url, "Finnhub EA quote");

  if (!q || q.c === 0) {
    console.log("⚠️   No data (c=0). Key may be invalid or market closed.");
    console.log("    Raw:", JSON.stringify(q));
  } else {
    const sign = q.dp >= 0 ? "+" : "";
    console.log(`✅  EA  $${q.c.toFixed(2)}  ${sign}${q.d.toFixed(2)} (${sign}${q.dp.toFixed(2)}%)`);
  }
} catch (e) {
  console.error(`❌  Finnhub error: ${e.message}`);
}

// ── Test 4: Yahoo Finance fallback — European tickers ────────────────────────
console.log("\n━━━  Test 4: Yahoo Finance — European/international tickers  ━━━");

async function yahooQuote(ticker) {
  const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}`, {
    headers: { "User-Agent": "Mozilla/5.0" }
  });
  if (!res.ok) return null;
  const d = await res.json();
  const meta = d?.chart?.result?.[0]?.meta;
  if (!meta?.regularMarketPrice) return null;
  const price = meta.regularMarketPrice;
  const prev = meta.previousClose ?? meta.chartPreviousClose ?? price;
  const pct = ((price - prev) / prev * 100).toFixed(2);
  return { price, pct: parseFloat(pct), currency: meta.currency ?? "?" };
}

const intlTickers = ["NACON.PA", "UBI.PA", "CDR.WA", "EMBRAC-B.ST", "CCOEY"];
for (const t of intlTickers) {
  const q = await yahooQuote(t);
  if (!q) { console.log(`    ${t.padEnd(14)} — no data`); continue; }
  const sign = q.pct >= 0 ? "+" : "";
  console.log(`✅  ${t.padEnd(14)} ${q.currency} ${q.price.toFixed(2).padStart(8)}  ${sign}${q.pct.toFixed(2)}%`);
}

console.log("\n━━━  Done  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
