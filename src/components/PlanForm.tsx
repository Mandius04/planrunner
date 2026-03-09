"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { INSTRUMENTS as INSTRUMENTS_FULL } from "@/lib/instruments";
import { INSTRUMENTS as INSTRUMENTS_MARKET } from "@/lib/market-data";

/** Convert stored JSON format to plain text. Old plans may have JSON; we show only readable text. */
function jsonToPlainText(value: string): string {
  if (!value || !value.trim().startsWith("{")) return value;
  try {
    const obj = JSON.parse(value) as Record<string, unknown>;
    if (obj.conditions && Array.isArray(obj.conditions)) {
      const conds = (obj.conditions as string[]).filter(Boolean).join("\n");
      const notes = (obj.notes as string) || "";
      return [conds, notes].filter(Boolean).join("\n\n");
    }
    if (obj.takeProfit !== undefined || obj.stopLoss !== undefined || obj.notes) {
      const parts: string[] = [];
      if (obj.takeProfit) parts.push(`Take profit: ${obj.takeProfit}`);
      if (obj.stopLoss) parts.push(`Stop loss: ${obj.stopLoss}`);
      if (obj.notes) parts.push(String(obj.notes));
      return parts.join("\n");
    }
  } catch {
    /* not valid JSON */
  }
  return value;
}

type Plan = {
  id: string;
  name: string;
  description: string | null;
  symbol: string | null;
  assetClass: string | null;
  entryRules: string;
  exitRules: string;
  riskPercent: number | null;
  isActive: boolean;
};

export default function PlanForm({ plan }: { plan?: Plan }) {
  const router = useRouter();
  const [name, setName] = useState(plan?.name ?? "");
  const [description, setDescription] = useState(plan?.description ?? "");
  const [symbol, setSymbol] = useState(plan?.symbol ?? "");
  const assetClass = symbol
    ? INSTRUMENTS_MARKET.forex.some((i) => i.id === symbol)
      ? "forex"
      : /^(ES|NQ|MNQ|MES|YM|RTY|M2K|MYM|GC|SI|CL|NG|MCL|MGC|ZB|ZN|HG|GLD|SLV|USO|SPY|QQQ|IWM|DAX|FTSE)/i.test(symbol)
        ? "futures"
        : INSTRUMENTS_MARKET.commodities.some((i) => i.id === symbol)
          ? "commodities"
          : plan?.assetClass ?? null
    : plan?.assetClass ?? null;
  const [entryRules, setEntryRules] = useState(
    jsonToPlainText(plan?.entryRules ?? "")
  );
  const [exitRules, setExitRules] = useState(
    jsonToPlainText(plan?.exitRules ?? "")
  );
  const [riskPercent, setRiskPercent] = useState(plan?.riskPercent ?? "");
  const [isActive, setIsActive] = useState(plan?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (plan) {
      setName(plan.name);
      setDescription(plan.description ?? "");
      setSymbol(plan.symbol ?? "");
      setEntryRules(jsonToPlainText(plan.entryRules));
      setExitRules(jsonToPlainText(plan.exitRules));
      setRiskPercent(plan.riskPercent != null ? String(plan.riskPercent) : "");
      setIsActive(plan.isActive);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only sync when plan id changes
  }, [plan?.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const body = {
        name,
        description: description || null,
        symbol: symbol || null,
        assetClass: assetClass || null,
        entryRules,
        exitRules,
        riskPercent: riskPercent === "" ? null : Number(riskPercent),
        isActive,
      };
      const url = plan ? `/api/plans/${plan.id}` : "/api/plans";
      const method = plan ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to save");
        return;
      }
      const data = await res.json();
      router.push(`/plans/${data.id}`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Plan name *</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="e.g. EUR/USD 4H pullback"
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description (optional)</label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Buy pullbacks in an uptrend on the 4H"
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Instrument (optional)</label>
        <select
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
        >
          <option value="">None</option>
          {INSTRUMENTS_FULL.map((i) => (
            <option key={i.id} value={i.id}>{i.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">When do you enter? *</label>
        <p className="text-xs text-[var(--muted)] mb-2">
          List your conditions in plain English. Example: RSI below 30, price at daily support, 4H trend up.
        </p>
        <textarea
          value={entryRules}
          onChange={(e) => setEntryRules(e.target.value)}
          rows={4}
          required
          placeholder="Example: RSI must be below 30. Price must touch the daily support level. Higher timeframe (4H) must show higher highs and higher lows. I only enter during London or NY session."
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">When do you exit? *</label>
        <p className="text-xs text-[var(--muted)] mb-2">
          Your take-profit and stop-loss. Example: Take profit at 2R, stop loss at 1R.
        </p>
        <textarea
          value={exitRules}
          onChange={(e) => setExitRules(e.target.value)}
          rows={4}
          required
          placeholder="Example: Take profit at 2R (2x my stop). Stop loss at 1R. If price goes 1R in my favor, I move stop to breakeven."
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
        />
      </div>
      <div className="flex gap-4 items-center">
        <div>
          <label className="block text-sm font-medium mb-1">Risk % per trade</label>
          <input
            type="number"
            step="0.5"
            min="0"
            value={riskPercent}
            onChange={(e) => setRiskPercent(e.target.value)}
            placeholder="1"
            className="w-24 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
          />
        </div>
        <div className="flex items-center gap-2 pt-6">
          <input
            type="checkbox"
            id="active"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          <label htmlFor="active" className="text-sm">Active</label>
        </div>
      </div>
      {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-white hover:bg-[var(--accent-dim)] disabled:opacity-50"
      >
        {saving ? "Saving…" : plan ? "Update plan" : "Create plan"}
      </button>
    </form>
  );
}
