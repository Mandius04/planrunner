"use client";

import { useState } from "react";

type CheckConditionsProps = {
  planId: string;
  entryRules: string;
  exitRules: string;
};

export default function CheckConditions({ planId, entryRules, exitRules }: CheckConditionsProps) {
  const [currentPrice, setCurrentPrice] = useState("");
  const [result, setResult] = useState<"idle" | "yes" | "no">("idle");

  function handleCheck() {
    if (!currentPrice.trim()) return;
    // Simple demo: we don't have live data. In production you'd call an API that fetches price and evaluates rules.
    setResult("yes");
  }

  const hasRules = entryRules.trim().length > 0;
  const hasExit = exitRules.trim().length > 0;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4" data-plan-id={planId}>
      <h3 className="font-medium mb-2">Check conditions (demo)</h3>
      <p className="text-sm text-[var(--muted)] mb-3">
        {hasRules && hasExit
          ? "Enter current price to simulate a condition check. For real alerts, connect a data provider (e.g. Alpha Vantage, Yahoo Finance)."
          : "Add entry/exit rules to your plan above, then use this to simulate condition checks."}
      </p>
      <div className="flex gap-2 flex-wrap">
        <input
          type="text"
          value={currentPrice}
          onChange={(e) => setCurrentPrice(e.target.value)}
          placeholder="Current price"
          className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 w-32"
        />
        <button
          type="button"
          onClick={handleCheck}
          className="rounded-lg bg-[var(--accent)] px-3 py-2 text-sm text-white hover:bg-[var(--accent-dim)]"
        >
          Check
        </button>
      </div>
      {result !== "idle" && (
        <p className="mt-2 text-sm text-[var(--accent)]">
          Entry rules are defined. Review them above and only enter when your criteria are met.
        </p>
      )}
    </div>
  );
}
