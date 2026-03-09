/**
 * Instruments commonly traded with prop firms (FTMO, Apex, Topstep, Funded Next, etc.).
 * Research-based: FTMO (forex, metals, indices), Apex/Topstep (CME futures).
 * Used for journal, plans, selection – not for market data (market-data.ts).
 */

export type Instrument = { id: string; name: string };

export const INSTRUMENTS: Instrument[] = [
  // Forex majors (FTMO, forex prop firms)
  { id: "EURUSD", name: "EUR/USD" },
  { id: "GBPUSD", name: "GBP/USD" },
  { id: "USDJPY", name: "USD/JPY" },
  { id: "AUDUSD", name: "AUD/USD" },
  { id: "USDCAD", name: "USD/CAD" },
  { id: "USDCHF", name: "USD/CHF" },
  { id: "NZDUSD", name: "NZD/USD" },
  // Forex minors
  { id: "EURJPY", name: "EUR/JPY" },
  { id: "EURGBP", name: "EUR/GBP" },
  { id: "GBPJPY", name: "GBP/JPY" },
  { id: "AUDJPY", name: "AUD/JPY" },
  { id: "EURCHF", name: "EUR/CHF" },
  { id: "GBPAUD", name: "GBP/AUD" },
  { id: "AUDNZD", name: "AUD/NZD" },
  { id: "CADJPY", name: "CAD/JPY" },
  { id: "EURAUD", name: "EUR/AUD" },
  // Metals (FTMO: XAUUSD/XAGUSD; futures: GC/SI)
  { id: "XAUUSD", name: "XAU/USD (Gold)" },
  { id: "XAGUSD", name: "XAG/USD (Silver)" },
  { id: "GC", name: "GC (Gold futures)" },
  { id: "SI", name: "SI (Silver futures)" },
  { id: "MGC", name: "MGC (Micro Gold)" },
  { id: "SIL", name: "SIL (Micro Silver)" },
  { id: "HG", name: "HG (Copper)" },
  { id: "MHG", name: "MHG (Micro Copper)" },
  { id: "PL", name: "PL (Platinum)" },
  // Indices – full size (CME, FTMO)
  { id: "ES", name: "ES (S&P 500)" },
  { id: "NQ", name: "NQ (Nasdaq 100)" },
  { id: "YM", name: "YM (Dow)" },
  { id: "RTY", name: "RTY (Russell 2000)" },
  { id: "NKD", name: "NKD (Nikkei)" },
  { id: "DAX", name: "DAX" },
  { id: "FTSE", name: "FTSE 100" },
  // Indices – micro (Apex, Topstep)
  { id: "MES", name: "MES (Micro S&P)" },
  { id: "MNQ", name: "MNQ (Micro Nasdaq)" },
  { id: "MYM", name: "MYM (Micro Dow)" },
  { id: "M2K", name: "M2K (Micro Russell)" },
  // Energy – full & micro
  { id: "CL", name: "CL (Crude Oil)" },
  { id: "MCL", name: "MCL (Micro Crude)" },
  { id: "NG", name: "NG (Natural Gas)" },
  { id: "MNG", name: "MNG (Micro Nat Gas)" },
  { id: "QM", name: "QM (E-mini Crude)" },
  // Bonds (CME)
  { id: "ZB", name: "ZB (30Y Bond)" },
  { id: "ZN", name: "ZN (10Y Note)" },
  { id: "ZT", name: "ZT (2Y Note)" },
  { id: "ZF", name: "ZF (5Y Note)" },
  // FX futures (CME)
  { id: "6E", name: "6E (Euro FX)" },
  { id: "6J", name: "6J (Yen)" },
  { id: "6B", name: "6B (British Pound)" },
  { id: "6A", name: "6A (Australian $)" },
  // Agricultural (Apex)
  { id: "ZC", name: "ZC (Corn)" },
  { id: "ZW", name: "ZW (Wheat)" },
  { id: "ZS", name: "ZS (Soybeans)" },
  { id: "LE", name: "LE (Live Cattle)" },
  // Crypto (Apex, Topstep)
  { id: "MBT", name: "MBT (Micro Bitcoin)" },
  { id: "MET", name: "MET (Micro Ether)" },
  { id: "BTC", name: "BTC (Bitcoin)" },
  { id: "ETH", name: "ETH (Ethereum)" },
  // ETFs (proxy / retail)
  { id: "SPY", name: "SPY (S&P ETF)" },
  { id: "QQQ", name: "QQQ (Nasdaq ETF)" },
  { id: "GLD", name: "GLD (Gold ETF)" },
  { id: "SLV", name: "SLV (Silver ETF)" },
  { id: "USO", name: "USO (Oil ETF)" },
  { id: "IWM", name: "IWM (Russell ETF)" },
];
