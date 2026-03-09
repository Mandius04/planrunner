"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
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

export default function MarketPreview() {
  const [favourite, setFavourite] = useState<{ assetClass: AssetClass; instrumentId: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<{
    symbol: string;
    structure: { rawBias: string };
    analysis: string;
  } | null>(null);

  useEffect(() => {
    setFavourite(getFavourite());
  }, []);

  useEffect(() => {
    if (!favourite) return;
    setLoading(true);
    setPreview(null);
    fetch("/api/market-analyzer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assetClass: favourite.assetClass, instrumentId: favourite.instrumentId }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!data.error) setPreview(data);
      })
      .finally(() => setLoading(false));
    // favourite is a single object; we reload preview when it changes
  }, [favourite]);

  if (!favourite) return null;

  const instruments = INSTRUMENTS[favourite.assetClass];
  const name = instruments?.find((i) => i.id === favourite.instrumentId)?.name ?? favourite.instrumentId;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold">Favourite pair</h2>
        <Link
          href="/market"
          className="text-xs font-medium text-[var(--accent)] hover:underline"
        >
          View full
        </Link>
      </div>
      <p className="text-sm text-[var(--muted)] mb-3">{name}</p>
      {loading && <p className="text-sm text-[var(--muted)]">Loading…</p>}
      {preview && !loading && (
        <div className="space-y-2">
          <p className={`text-sm font-medium capitalize ${getBiasColor(preview.structure.rawBias)}`}>
            {preview.structure.rawBias}
          </p>
          <p className="text-xs text-[var(--muted)] line-clamp-3">
            {preview.analysis.replace(/#{1,3}\s*/g, "").split("\n").slice(0, 4).join(" ")}
          </p>
        </div>
      )}
      {!preview && !loading && favourite && (
        <Link
          href="/market"
          className="text-sm text-[var(--accent)] hover:underline"
        >
          Analyze {name}
        </Link>
      )}
    </div>
  );
}
