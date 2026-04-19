/**
 * Maps publisher/developer names to stock tickers.
 * Exchanges: NASDAQ/NYSE (US), TYO (Tokyo), EPA (Paris), LON (London),
 *            HKG (Hong Kong), XPAR (Euronext Paris).
 * "Private" = not publicly traded.
 *
 * Verified tickers as of April 2026:
 *   EA       - Electronic Arts Inc. (NASDAQ)
 *   ATVI     - Activision Blizzard (acquired by MSFT; mapped to MSFT)
 *   NTDOY    - Nintendo Co. Ltd. ADR (OTC Pink / NASDAQ)
 *   SONY     - Sony Group Corp. ADR (NYSE)
 *   TTWO     - Take-Two Interactive (NASDAQ)
 *   CCOEY    - Capcom Co. Ltd. ADR (OTC)
 *   9684.T   - Square Enix Holdings (TSE) — ADR: SQNXF
 *   9766.T   - Konami Group Corp. (TSE) — ADR: KNMCY
 *   UBI.PA   - Ubisoft Entertainment (Euronext Paris)
 *   THQ      - THQ Nordic / Embracer Group — EMBRAC-B.ST (Nasdaq Stockholm)
 *   MSFT     - Microsoft (Xbox / Bethesda / Activision)
 *   NTES     - NetEase Inc. ADR (NASDAQ)
 *   700.HK   - Tencent Holdings (HKEX) — ADR: TCEHY
 *   9684.T   - Square Enix (TSE)
 *   SE       - Sea Limited / Garena (NYSE)
 *   NCSOFT   - NCSoft Corp. (KRX: 036570) — OTC: NCSOFT
 *   NEXON    - Nexon Co. Ltd. (TSE: 3659)
 *   DENA     - DeNA Co. Ltd. (TSE: 2432)
 *   GREE     - GREE Inc. (TSE: 3632)
 *   PLTK     - Playtika Holding Corp. (NASDAQ)
 */

export interface PublisherInfo {
  ticker: string | null;
  exchange: string | null;
  displayName: string;
}

const PUBLISHER_MAP: Record<string, PublisherInfo> = {
  // ── United States ──────────────────────────────────────────────
  "Electronic Arts": { ticker: "EA", exchange: "NASDAQ", displayName: "Electronic Arts" },
  "EA": { ticker: "EA", exchange: "NASDAQ", displayName: "Electronic Arts" },
  "EA Sports": { ticker: "EA", exchange: "NASDAQ", displayName: "Electronic Arts" },
  "Maxis": { ticker: "EA", exchange: "NASDAQ", displayName: "EA (Maxis)" },

  "Activision": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (Activision)" },
  "Activision Blizzard": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (Activision Blizzard)" },
  "Blizzard Entertainment": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (Blizzard)" },
  "Call of Duty": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (Activision)" },

  "Take-Two Interactive": { ticker: "TTWO", exchange: "NASDAQ", displayName: "Take-Two Interactive" },
  "Take-Two": { ticker: "TTWO", exchange: "NASDAQ", displayName: "Take-Two Interactive" },
  "Rockstar Games": { ticker: "TTWO", exchange: "NASDAQ", displayName: "Take-Two (Rockstar)" },
  "2K Games": { ticker: "TTWO", exchange: "NASDAQ", displayName: "Take-Two (2K)" },
  "2K": { ticker: "TTWO", exchange: "NASDAQ", displayName: "Take-Two (2K)" },
  "Firaxis Games": { ticker: "TTWO", exchange: "NASDAQ", displayName: "Take-Two (Firaxis)" },
  "Private Division": { ticker: "TTWO", exchange: "NASDAQ", displayName: "Take-Two (Private Division)" },

  "Microsoft": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft" },
  "Xbox Game Studios": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (Xbox)" },
  "Bethesda Softworks": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (Bethesda)" },
  "id Software": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (id Software)" },
  "Obsidian Entertainment": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (Obsidian)" },
  "inXile Entertainment": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (inXile)" },
  "Rare": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (Rare)" },
  "Turn 10 Studios": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (Turn 10)" },

  "Warner Bros. Games": { ticker: "WBD", exchange: "NASDAQ", displayName: "Warner Bros. Discovery" },
  "Warner Bros. Interactive": { ticker: "WBD", exchange: "NASDAQ", displayName: "Warner Bros. Discovery" },
  "WB Games": { ticker: "WBD", exchange: "NASDAQ", displayName: "Warner Bros. Discovery" },
  "Rocksteady Studios": { ticker: "WBD", exchange: "NASDAQ", displayName: "WBD (Rocksteady)" },
  "NetherRealm Studios": { ticker: "WBD", exchange: "NASDAQ", displayName: "WBD (NetherRealm)" },

  "THQ Nordic": { ticker: "EMBRAC-B.ST", exchange: "NASDAQ Stockholm", displayName: "Embracer Group (THQ Nordic)" },
  "Embracer Group": { ticker: "EMBRAC-B.ST", exchange: "NASDAQ Stockholm", displayName: "Embracer Group" },
  "Koch Media": { ticker: "EMBRAC-B.ST", exchange: "NASDAQ Stockholm", displayName: "Embracer (Koch Media)" },
  "Deep Silver": { ticker: "EMBRAC-B.ST", exchange: "NASDAQ Stockholm", displayName: "Embracer (Deep Silver)" },
  "Gearbox Software": { ticker: "EMBRAC-B.ST", exchange: "NASDAQ Stockholm", displayName: "Embracer (Gearbox)" },

  "Playtika": { ticker: "PLTK", exchange: "NASDAQ", displayName: "Playtika" },

  // ── Japan ──────────────────────────────────────────────────────
  "Nintendo": { ticker: "NTDOY", exchange: "OTC", displayName: "Nintendo" },
  "Nintendo of America": { ticker: "NTDOY", exchange: "OTC", displayName: "Nintendo" },

  "Sony": { ticker: "SONY", exchange: "NYSE", displayName: "Sony Group" },
  "Sony Interactive Entertainment": { ticker: "SONY", exchange: "NYSE", displayName: "Sony (PlayStation)" },
  "PlayStation Studios": { ticker: "SONY", exchange: "NYSE", displayName: "Sony (PlayStation Studios)" },
  "Insomniac Games": { ticker: "SONY", exchange: "NYSE", displayName: "Sony (Insomniac)" },
  "Naughty Dog": { ticker: "SONY", exchange: "NYSE", displayName: "Sony (Naughty Dog)" },
  "Guerrilla Games": { ticker: "SONY", exchange: "NYSE", displayName: "Sony (Guerrilla)" },
  "Santa Monica Studio": { ticker: "SONY", exchange: "NYSE", displayName: "Sony (Santa Monica)" },

  // Primary TSE listing — Yahoo Finance returns live JPY price
  "Capcom": { ticker: "9697.T", exchange: "TSE", displayName: "Capcom" },
  "Capcom Co., Ltd.": { ticker: "9697.T", exchange: "TSE", displayName: "Capcom" },

  // Square Enix sold Eidos/Crystal Dynamics to Embracer in 2022; core business still 9684.T
  "Square Enix": { ticker: "9684.T", exchange: "TSE", displayName: "Square Enix" },
  "Square Enix Holdings": { ticker: "9684.T", exchange: "TSE", displayName: "Square Enix" },
  "Eidos-Montréal": { ticker: "9684.T", exchange: "TSE", displayName: "Square Enix (Eidos)" },

  "Konami": { ticker: "KNMCY", exchange: "OTC", displayName: "Konami" },
  "Konami Digital Entertainment": { ticker: "KNMCY", exchange: "OTC", displayName: "Konami" },

  "Bandai Namco": { ticker: "NCBDF", exchange: "OTC", displayName: "Bandai Namco" },
  "Bandai Namco Entertainment": { ticker: "NCBDF", exchange: "OTC", displayName: "Bandai Namco" },
  "Namco": { ticker: "NCBDF", exchange: "OTC", displayName: "Bandai Namco" },

  "Sega": { ticker: "SGAMY", exchange: "OTC", displayName: "Sega Sammy" },
  "Sega Sammy": { ticker: "SGAMY", exchange: "OTC", displayName: "Sega Sammy" },
  "Atlus": { ticker: "SGAMY", exchange: "OTC", displayName: "Sega (Atlus)" },

  "Koei Tecmo": { ticker: "KOEIY", exchange: "OTC", displayName: "Koei Tecmo" },
  "Koei Tecmo Games": { ticker: "KOEIY", exchange: "OTC", displayName: "Koei Tecmo" },
  "Team Ninja": { ticker: "KOEIY", exchange: "OTC", displayName: "Koei Tecmo (Team Ninja)" },

  "Nexon": { ticker: "3659.T", exchange: "TSE", displayName: "Nexon" },
  "DeNA": { ticker: "2432.T", exchange: "TSE", displayName: "DeNA" },
  "GREE": { ticker: "3632.T", exchange: "TSE", displayName: "GREE" },

  // ── Korea ──────────────────────────────────────────────────────
  "NCSoft": { ticker: "036570.KS", exchange: "KRX", displayName: "NCSoft" },
  "Netmarble": { ticker: "251270.KS", exchange: "KRX", displayName: "Netmarble" },
  "Krafton": { ticker: "259960.KS", exchange: "KRX", displayName: "Krafton (PUBG)" },
  "PUBG Corporation": { ticker: "259960.KS", exchange: "KRX", displayName: "Krafton (PUBG)" },
  "Pearl Abyss": { ticker: "263750.KQ", exchange: "KOSDAQ", displayName: "Pearl Abyss" },

  // ── China ──────────────────────────────────────────────────────
  "Tencent": { ticker: "TCEHY", exchange: "OTC", displayName: "Tencent" },
  "Tencent Games": { ticker: "TCEHY", exchange: "OTC", displayName: "Tencent Games" },
  "NetEase": { ticker: "NTES", exchange: "NASDAQ", displayName: "NetEase" },
  "NetEase Games": { ticker: "NTES", exchange: "NASDAQ", displayName: "NetEase Games" },

  // ── Europe ─────────────────────────────────────────────────────
  "Ubisoft": { ticker: "UBI.PA", exchange: "Euronext Paris", displayName: "Ubisoft" },
  "Ubisoft Entertainment": { ticker: "UBI.PA", exchange: "Euronext Paris", displayName: "Ubisoft" },
  "Ubisoft Montreal": { ticker: "UBI.PA", exchange: "Euronext Paris", displayName: "Ubisoft" },

  "CD Projekt": { ticker: "CDR.WA", exchange: "WSE", displayName: "CD Projekt" },
  "CD PROJEKT RED": { ticker: "CDR.WA", exchange: "WSE", displayName: "CD Projekt RED" },
  "CD Projekt Red": { ticker: "CDR.WA", exchange: "WSE", displayName: "CD Projekt RED" },

  // Focus Entertainment was taken private by Kea Capital in 2023 — FOCUS.PA delisted
  "Focus Entertainment": { ticker: null, exchange: null, displayName: "Focus Entertainment (Private)" },
  "Focus Home Interactive": { ticker: null, exchange: null, displayName: "Focus Entertainment (Private)" },
  "Nacon": { ticker: "NACON.PA", exchange: "Euronext Paris", displayName: "Nacon" },

  // ── Private / Indie ────────────────────────────────────────────
  // 505 Games is owned by Digital Bros (DGB.MI, Milan), too illiquid to track usefully
  "505 Games": { ticker: null, exchange: null, displayName: "505 Games (Private)" },
  "Playstack": { ticker: null, exchange: null, displayName: "Playstack (Private)" },
  "PlaySide": { ticker: "PLY.AX", exchange: "ASX", displayName: "PlaySide Studios" },
  "PlaySide Studios": { ticker: "PLY.AX", exchange: "ASX", displayName: "PlaySide Studios" },

  "Valve": { ticker: null, exchange: null, displayName: "Valve (Private)" },
  "Valve Corporation": { ticker: null, exchange: null, displayName: "Valve (Private)" },
  "Epic Games": { ticker: null, exchange: null, displayName: "Epic Games (Private)" },
  "Riot Games": { ticker: "TCEHY", exchange: "OTC", displayName: "Tencent (Riot Games)" },
  "Mojang": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (Mojang)" },
  "Mojang Studios": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (Mojang)" },
  "Double Fine Productions": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (Double Fine)" },
  "ZeniMax Media": { ticker: "MSFT", exchange: "NASDAQ", displayName: "Microsoft (ZeniMax)" },
  "Bungie": { ticker: "SONY", exchange: "NYSE", displayName: "Sony (Bungie)" },
};

/** Normalizes a publisher name for fuzzy lookup */
function normalize(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
}

const NORMALIZED_MAP: Map<string, PublisherInfo> = new Map(
  Object.entries(PUBLISHER_MAP).map(([k, v]) => [normalize(k), v])
);

export function getPublisherInfo(publisherName: string): PublisherInfo {
  const direct = PUBLISHER_MAP[publisherName];
  if (direct) return direct;

  const norm = normalize(publisherName);
  const fromNorm = NORMALIZED_MAP.get(norm);
  if (fromNorm) return fromNorm;

  // Partial match: check if any known key is contained in the publisher name
  for (const [key, info] of NORMALIZED_MAP.entries()) {
    if (norm.includes(key) || key.includes(norm)) return info;
  }

  return { ticker: null, exchange: null, displayName: publisherName };
}

export { PUBLISHER_MAP };
