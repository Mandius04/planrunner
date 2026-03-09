"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type Plan = { id: string; name: string };

export default function TradeForm({
  plans,
  selectedSymbol = "",
}: {
  plans: Plan[];
  selectedSymbol?: string;
}) {
  const router = useRouter();
  const [symbol, setSymbol] = useState(selectedSymbol);
  const [side, setSide] = useState<"long" | "short">("long");
  const [entryPrice, setEntryPrice] = useState("");
  const [exitPrice, setExitPrice] = useState("");
  const [stopLoss, setStopLoss] = useState("");
  const [takeProfit, setTakeProfit] = useState("");
  const [quantity, setQuantity] = useState("");
  const [planId, setPlanId] = useState("");
  const [notes, setNotes] = useState("");
  const [followedPlan, setFollowedPlan] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (selectedSymbol) setSymbol(selectedSymbol);
  }, [selectedSymbol]);

  const entry = parseFloat(entryPrice);
  const stop = parseFloat(stopLoss);
  const target = parseFloat(takeProfit);
  const qty = parseFloat(quantity);

  const riskDollar =
    !isNaN(entry) && !isNaN(stop) && qty > 0
      ? Math.abs(entry - stop) * qty
      : null;

  const potentialPnl =
    !isNaN(entry) && !isNaN(target) && qty > 0
      ? (side === "long" ? target - entry : entry - target) * qty
      : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSymbol || !symbol) {
      setError("Please select an instrument from the curtain above.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/trades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol,
          side,
          entryPrice: Number(entryPrice),
          exitPrice: Number(exitPrice),
          quantity: Number(quantity),
          planId: planId || null,
          notes: notes || null,
          followedPlan,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to save");
        return;
      }
      const data = await res.json();
      router.push(`/journal/${data.id}`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Instrument *</label>
          <p className="text-xs text-[var(--muted)] mb-1">Select from the curtain above</p>
          <div
            className={`rounded-lg border px-3 py-2 text-sm ${
              symbol ? "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]" : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)]"
            }`}
          >
            {symbol || "—"}
          </div>
          {!symbol && (
            <p className="text-xs text-[var(--muted)] mt-0.5">Pick an instrument from the curtain above</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Side *</label>
          <select
            value={side}
            onChange={(e) => setSide(e.target.value as "long" | "short")}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
          >
            <option value="long">Long</option>
            <option value="short">Short</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Entry price *</label>
          <input
            type="number"
            step="any"
            value={entryPrice}
            onChange={(e) => setEntryPrice(e.target.value)}
            required
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Exit price *</label>
          <input
            type="number"
            step="any"
            value={exitPrice}
            onChange={(e) => setExitPrice(e.target.value)}
            required
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Quantity *</label>
          <input
            type="number"
            step="any"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Stop loss (optional)</label>
          <input
            type="number"
            step="any"
            value={stopLoss}
            onChange={(e) => setStopLoss(e.target.value)}
            placeholder="For risk calc"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Take profit (optional)</label>
          <input
            type="number"
            step="any"
            value={takeProfit}
            onChange={(e) => setTakeProfit(e.target.value)}
            placeholder="For P/L calc"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
          />
        </div>
      </div>
      {(riskDollar !== null || potentialPnl !== null) && (
        <div className="flex flex-wrap gap-4 p-4 rounded-lg border border-[var(--border)] bg-[var(--card)]">
          {riskDollar !== null && (
            <div>
              <span className="text-xs text-[var(--muted)]">Risk</span>
              <p className="font-semibold text-[var(--danger)]">−${riskDollar.toFixed(2)}</p>
            </div>
          )}
          {potentialPnl !== null && (
            <div>
              <span className="text-xs text-[var(--muted)]">Potential P/L</span>
              <p
                className={`font-semibold ${
                  potentialPnl >= 0 ? "text-[var(--accent)]" : "text-[var(--danger)]"
                }`}
              >
                {potentialPnl >= 0 ? "+" : ""}${potentialPnl.toFixed(2)}
              </p>
            </div>
          )}
        </div>
      )}
      <div>
        <label className="block text-sm font-medium mb-1">Link to plan</label>
        <select
          value={planId}
          onChange={(e) => setPlanId(e.target.value)}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
        >
          <option value="">None</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="followed"
          checked={followedPlan}
          onChange={(e) => setFollowedPlan(e.target.checked)}
        />
        <label htmlFor="followed" className="text-sm">I followed my plan</label>
      </div>
        <div>
          <label className="block text-sm font-medium mb-1">Notes (optional)</label>
          <p className="text-xs text-[var(--muted)] mb-2">
            What setup did you see? How did you feel? What went right or wrong?
          </p>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Example: Saw RSI oversold at support. Felt patient. Waited for confirmation. Exited early—could have held for 2R."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
          />
        </div>
      {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
      <button
        type="submit"
        disabled={saving || !symbol}
        className="rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-white hover:bg-[var(--accent-dim)] disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save trade"}
      </button>
    </form>
  );
}
