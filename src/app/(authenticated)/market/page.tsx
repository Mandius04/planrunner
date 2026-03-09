"use client";

import { useState, useEffect } from "react";
import { INSTRUMENTS, type AssetClass } from "@/lib/market-data";

const FAV_KEY = "planrunner_favourite_pair";

function getFavourite(): { assetClass: AssetClass; instrumentId: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const s = localStorage.getItem(FAV_KEY);
    if (!s) return null;
    const j = JSON.parse(s) as { assetClass: AssetClass; instrumentId: string };
    if (j.assetClass && j.instrumentId) return j;
  } catch {}
  return null;
}

function getBiasColor(bias: string): string {
  const b = bias.toLowerCase();
  if (b.includes("bullish")) return "text-emerald-500";
  if (b.includes("bearish")) return "text-red-400";
  return "text-[var(--muted)]";
}

export default function MarketAnalyzerPage() {
  const [assetClass, setAssetClass] = useState<AssetClass>("forex");
  const [instrumentId, setInstrumentId] = useState(INSTRUMENTS.forex[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [favourite, setFavourite] = useState<{ assetClass: AssetClass; instrumentId: string } | null>(null);
  const [result, setResult] = useState<{
    symbol: string;
    assetClass: string;
    structure: { recentHigh: number; recentLow: number; current: number; swing: string; rawBias: string };
    analysis: string;
  } | null>(null);

  const instruments = INSTRUMENTS[assetClass];

  useEffect(() => {
    setFavourite(getFavourite());
  }, []);

  useEffect(() => {
    const list = INSTRUMENTS[assetClass];
    if (!list.some((i) => i.id === instrumentId) && list.length) setInstrumentId(list[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only sync when asset class changes
  }, [assetClass]);

  function saveFavourite() {
    const fav = { assetClass, instrumentId };
    localStorage.setItem(FAV_KEY, JSON.stringify(fav));
    setFavourite(fav);
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/market-analyzer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetClass, instrumentId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Analysis failed");
        return;
      }
      setResult(data);
    } finally {
      setLoading(false);
    }
  }

  function renderAnalysis(text: string, biasColor: (s: string) => string) {
    const html = text
      .replace(/^#{1,3}\s*(.+)$/gm, "<h3 class='font-semibold text-[var(--accent)] mt-4 mb-1'>$1</h3>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br/>");
    // Color first line of Bias section (Bullish/Bearish/Neutral)
    return html.replace(
      /(<h3[^>]*>Bias<\/h3>)((?:Bullish|Bearish|Neutral)[^<]*?)(<br\/>)/i,
      (_, h3, line, br) => `${h3}<span class="${biasColor(line)} font-medium">${line}</span>${br}`
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Market Analyzer</h1>
      <p className="text-[var(--muted)] mb-6">
        High-to-mid timeframe bias and low timeframe scalper view for forex, futures, and commodities.
      </p>

      <form onSubmit={handleAnalyze} className="space-y-4 max-w-xl mb-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Asset class</label>
            <select
              value={assetClass}
              onChange={(e) => {
                const ac = e.target.value as AssetClass;
                setAssetClass(ac);
                const list = INSTRUMENTS[ac];
                setInstrumentId(list[0]?.id ?? "");
              }}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
            >
              <option value="forex">Forex</option>
              <option value="futures">Futures</option>
              <option value="commodities">Commodities</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Instrument</label>
            <select
              value={instrumentId}
              onChange={(e) => setInstrumentId(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
            >
              {instruments.map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
          </div>
        </div>
        {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-white hover:bg-[var(--accent-dim)] disabled:opacity-50"
          >
            {loading ? "Analyzing…" : "Analyze bias"}
          </button>
          <button
            type="button"
            onClick={saveFavourite}
            className="rounded-lg border border-[var(--border)] px-4 py-2 font-medium hover:bg-[var(--card)] hover:border-[var(--muted)]"
          >
            {favourite?.assetClass === assetClass && favourite?.instrumentId === instrumentId ? "★ Favourite" : "☆ Set favourite"}
          </button>
        </div>
      </form>

      {result && (
        <div className="space-y-6 max-w-2xl">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
            <h2 className="text-lg font-semibold mb-3">{result.symbol} · {result.assetClass}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              <div>
                <p className="text-[var(--muted)]">Current</p>
                <p className="font-mono">{result.structure.current.toFixed(4)}</p>
              </div>
              <div>
                <p className="text-[var(--muted)]">Recent high</p>
                <p className="font-mono">{result.structure.recentHigh.toFixed(4)}</p>
              </div>
              <div>
                <p className="text-[var(--muted)]">Recent low</p>
                <p className="font-mono">{result.structure.recentLow.toFixed(4)}</p>
              </div>
              <div>
                <p className="text-[var(--muted)]">Bias</p>
                <p className={`font-mono font-medium capitalize ${getBiasColor(result.structure.rawBias)}`}>
                  {result.structure.rawBias}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
            <h2 className="text-lg font-semibold mb-4">Bias analysis</h2>
            <div
              className="prose prose-invert prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: renderAnalysis(result.analysis, getBiasColor) }}
            />
          </div>
        </div>
      )}

    </div>
  );
}
