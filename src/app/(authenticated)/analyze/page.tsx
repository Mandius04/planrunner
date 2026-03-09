"use client";

import { useState } from "react";

export default function AnalyzePage() {
  const [strategyText, setStrategyText] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setAnalysis("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai/strategy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ strategyText }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Analysis failed");
        return;
      }
      const data = await res.json();
      setAnalysis(data.analysis);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2 whitespace-nowrap">Strategy</h1>
      <p className="text-[var(--muted)] mb-6">
        Write your trading rules in plain English. Get feedback on what&apos;s clear, what&apos;s missing, and how to improve.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
        <div>
          <label className="block text-sm font-medium mb-1">Your trading rules</label>
          <p className="text-xs text-[var(--muted)] mb-2">
            Include: when you enter, when you exit, how much you risk, and what you avoid.
          </p>
          <textarea
            value={strategyText}
            onChange={(e) => setStrategyText(e.target.value)}
            rows={10}
            placeholder="Example: I only buy when RSI is below 30 and price touches the daily support. I risk 1% per trade. I take profit at 2R (2x my stop) and cut the trade at 1R if wrong. I never trade during major news. I only trade EUR/USD and gold."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
          />
        </div>
        {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
        <button
          type="submit"
          disabled={loading || !strategyText.trim()}
          className="rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-white hover:bg-[var(--accent-dim)] disabled:opacity-50"
        >
          {loading ? "Analyzing…" : "Analyze strategy"}
        </button>
      </form>
      {analysis && (
        <div className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 max-w-2xl">
          <h2 className="text-lg font-semibold mb-4">Feedback</h2>
          <div
            className="prose prose-invert prose-sm max-w-none"
            dangerouslySetInnerHTML={{
              __html: analysis
                .replace(/^#{1,3}\s*(.+)$/gm, "<h3 class='font-semibold mt-4'>$1</h3>")
                .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                .replace(/\n/g, "<br/>"),
            }}
          />
        </div>
      )}
    </div>
  );
}
