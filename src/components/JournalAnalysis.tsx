"use client";

import { useState } from "react";

export default function JournalAnalysis({
  tradeId,
  cachedAnalysis,
}: {
  tradeId: string;
  cachedAnalysis: string | null;
}) {
  const [analysis, setAnalysis] = useState(cachedAnalysis);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runAnalysis() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tradeId }),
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
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
      <h2 className="text-lg font-semibold mb-2">Journal analysis</h2>
      <p className="text-sm text-[var(--muted)] mb-4">
        Get feedback on execution, psychology, and one concrete improvement.
      </p>
      {!analysis ? (
        <button
          onClick={runAnalysis}
          disabled={loading}
          className="rounded-lg bg-[var(--accent)] px-4 py-2 text-white hover:bg-[var(--accent-dim)] disabled:opacity-50"
        >
          {loading ? "Analyzing…" : "Run analysis"}
        </button>
      ) : (
        <>
          <div
            className="prose prose-invert prose-sm max-w-none mb-4"
            dangerouslySetInnerHTML={{
              __html: analysis
                .replace(/\n/g, "<br/>")
                .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>"),
            }}
          />
          <button
            onClick={runAnalysis}
            disabled={loading}
            className="text-sm text-[var(--muted)] hover:text-[var(--accent)]"
          >
            {loading ? "Re-running…" : "Run again"}
          </button>
        </>
      )}
      {error && <p className="mt-2 text-sm text-[var(--danger)]">{error}</p>}
    </div>
  );
}
