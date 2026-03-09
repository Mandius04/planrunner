const ALPHA_BASE = "https://www.alphavantage.co/query";

export type AssetClass = "forex" | "futures" | "commodities";

export const INSTRUMENTS: Record<AssetClass, { id: string; name: string; avFrom?: string; avTo?: string; avSymbol?: string; avFunction?: string }[]> = {
  forex: [
    { id: "EURUSD", name: "EUR/USD", avFrom: "EUR", avTo: "USD" },
    { id: "GBPUSD", name: "GBP/USD", avFrom: "GBP", avTo: "USD" },
    { id: "USDJPY", name: "USD/JPY", avFrom: "USD", avTo: "JPY" },
    { id: "AUDUSD", name: "AUD/USD", avFrom: "AUD", avTo: "USD" },
    { id: "USDCAD", name: "USD/CAD", avFrom: "USD", avTo: "CAD" },
    { id: "USDCHF", name: "USD/CHF", avFrom: "USD", avTo: "CHF" },
    { id: "NZDUSD", name: "NZD/USD", avFrom: "NZD", avTo: "USD" },
    { id: "EURJPY", name: "EUR/JPY", avFrom: "EUR", avTo: "JPY" },
  ],
  futures: [
    { id: "SPY", name: "S&P 500 (via SPY)", avSymbol: "SPY" },
    { id: "QQQ", name: "Nasdaq 100 (via QQQ)", avSymbol: "QQQ" },
    { id: "GLD", name: "Gold (via GLD)", avSymbol: "GLD" },
    { id: "USO", name: "Crude oil (via USO)", avSymbol: "USO" },
    { id: "SLV", name: "Silver (via SLV)", avSymbol: "SLV" },
    { id: "IWM", name: "Russell 2000 (via IWM)", avSymbol: "IWM" },
  ],
  commodities: [
    { id: "WTI", name: "WTI Crude Oil", avFunction: "WTI" },
    { id: "BRENT", name: "Brent Crude", avFunction: "BRENT" },
    { id: "NATURAL_GAS", name: "Natural Gas", avFunction: "NATURAL_GAS" },
    { id: "COPPER", name: "Copper", avFunction: "COPPER" },
    { id: "GLD", name: "Gold (ETF)", avSymbol: "GLD" },
    { id: "SLV", name: "Silver (ETF)", avSymbol: "SLV" },
  ],
};

export interface OHLCBar {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

function parseOHLC(ts: Record<string, { "1. open": string; "2. high": string; "3. low": string; "4. close": string }>): OHLCBar[] {
  return Object.entries(ts).map(([date, o]) => ({
    date,
    open: parseFloat(o["1. open"]),
    high: parseFloat(o["2. high"]),
    low: parseFloat(o["3. low"]),
    close: parseFloat(o["4. close"]),
  })).sort((a, b) => a.date.localeCompare(b.date));
}

function parseFX(ts: Record<string, { "1. open": string; "2. high": string; "3. low": string; "4. close": string }>): OHLCBar[] {
  return parseOHLC(ts);
}

export async function fetchMarketData(
  apiKey: string,
  assetClass: AssetClass,
  instrumentId: string
): Promise<{ bars: OHLCBar[]; symbol: string }> {
  const forex = INSTRUMENTS.forex.find((i) => i.id === instrumentId);
  const futures = INSTRUMENTS.futures.find((i) => i.id === instrumentId);
  const commodity = INSTRUMENTS.commodities.find((i) => i.id === instrumentId);

  if (assetClass === "forex" && forex?.avFrom && forex?.avTo) {
    const url = `${ALPHA_BASE}?function=FX_DAILY&from_symbol=${forex.avFrom}&to_symbol=${forex.avTo}&apikey=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    const key = "Time Series FX (Daily)";
    if (!data[key]) throw new Error(data["Note"] || data["Error Message"] || "No forex data");
    const bars = parseFX(data[key]);
    return { bars, symbol: forex.name };
  }

  if ((assetClass === "futures" && futures?.avSymbol) || (assetClass === "commodities" && commodity?.avSymbol)) {
    const sym = futures?.avSymbol ?? commodity?.avSymbol;
    if (!sym) throw new Error("Unknown instrument");
    const url = `${ALPHA_BASE}?function=TIME_SERIES_DAILY&symbol=${sym}&apikey=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    const key = "Time Series (Daily)";
    if (!data[key]) throw new Error(data["Note"] || data["Error Message"] || "No data");
    const bars = parseOHLC(data[key]);
    return { bars, symbol: futures?.name ?? commodity?.name ?? sym };
  }

  if (assetClass === "commodities" && commodity?.avFunction) {
    const url = `${ALPHA_BASE}?function=${commodity.avFunction}&interval=daily&apikey=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    const key = "data";
    if (!data[key] || !Array.isArray(data[key])) throw new Error(data["Note"] || data["Error Message"] || "No data");
    const arr = data[key].slice(0, 100).reverse();
    const bars: OHLCBar[] = arr.map((d: { date: string; value: string }) => ({
      date: d.date,
      open: parseFloat(d.value),
      high: parseFloat(d.value),
      low: parseFloat(d.value),
      close: parseFloat(d.value),
    }));
    return { bars, symbol: commodity.name };
  }

  throw new Error("Unknown instrument");
}

export function computeStructure(bars: OHLCBar[]): {
  recentHigh: number;
  recentLow: number;
  current: number;
  swing: string;
  bias: string;
  summary: string;
} {
  if (bars.length < 5) {
    return {
      recentHigh: bars[bars.length - 1]?.high ?? 0,
      recentLow: bars[bars.length - 1]?.low ?? 0,
      current: bars[bars.length - 1]?.close ?? 0,
      swing: "insufficient data",
      bias: "neutral",
      summary: "Not enough bars for structure analysis.",
    };
  }
  const last20 = bars.slice(-20);
  const recentHigh = Math.max(...last20.map((b) => b.high));
  const recentLow = Math.min(...last20.map((b) => b.low));
  const current = bars[bars.length - 1].close;
  const prev5 = bars.slice(-6, -1).map((b) => b.close);
  const highs = last20.map((b) => b.high);
  const lows = last20.map((b) => b.low);
  const hh = highs[highs.length - 1] > (highs[highs.length - 2] ?? 0);
  const hl = (lows[lows.length - 1] ?? 0) > (lows[lows.length - 2] ?? 0);
  const swing = hh && hl ? "higher_highs_higher_lows" : !hh && !hl ? "lower_highs_lower_lows" : "mixed";
  const bias = swing === "higher_highs_higher_lows" ? "bullish" : swing === "lower_highs_lower_lows" ? "bearish" : "neutral";
  const change5 = prev5.length ? ((current - prev5[0]) / prev5[0]) * 100 : 0;
  const summary = `Current ${current.toFixed(4)}. 20-bar range: ${recentLow.toFixed(4)}–${recentHigh.toFixed(4)}. Structure: ${swing}. 5-bar change: ${change5.toFixed(2)}%.`;
  return { recentHigh, recentLow, current, swing, bias, summary };
}
