"use client";

import { useState, useEffect } from "react";

export default function TradeReviewPage() {
  const [image, setImage] = useState<File | null>(null);
  const [textInput, setTextInput] = useState("");
  const [planId, setPlanId] = useState("");
  const [plans, setPlans] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    analysis: string;
    rating: { letter: string; score: number | null };
  } | null>(null);

  useEffect(() => {
    fetch("/api/plans")
      .then((r) => r.json())
      .then((data) => setPlans(Array.isArray(data) ? data : []))
      .catch(() => setPlans([]));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!image && !textInput.trim()) {
      setError("Upload a screenshot or describe your setup in text");
      return;
    }
    setError("");
    setResult(null);
    setLoading(true);
    try {
      let res: Response;
      if (textInput.trim()) {
        res = await fetch("/api/ai/trade-review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: textInput.trim(), planId: planId || null }),
        });
      } else if (image) {
        const formData = new FormData();
        formData.append("image", image);
        if (planId) formData.append("planId", planId);
        res = await fetch("/api/ai/trade-review", { method: "POST", body: formData });
      } else {
        setError("Upload a screenshot or describe your setup in text");
        setLoading(false);
        return;
      }
      const raw = await res.text();
      let data: { analysis?: string; rating?: { letter: string; score: number | null }; error?: string } = {};
      if (raw) {
        try {
          data = JSON.parse(raw);
        } catch {
          data = { error: "Invalid response from server" };
        }
      }
      if (!res.ok) {
        setError(data.error || "Analysis failed");
        return;
      }
      setResult({
        analysis: data.analysis ?? "",
        rating: {
          letter: data.rating?.letter ?? "N/A",
          score: data.rating?.score ?? null,
        },
      });
    } catch {
      setError("Request failed. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  function renderAnalysis(text: string) {
    return text
      .replace(/^#{1,3}\s*(.+)$/gm, "<h3 class='font-semibold text-[var(--accent)] mt-4 mb-1'>$1</h3>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br/>");
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Setup Review</h1>
      <p className="text-[var(--muted)] mb-6">
        Upload a screenshot of your chart, or describe your setup below. Get a rating and feedback on whether it&apos;s worth taking.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-xl mb-8">
        <div>
          <label className="block text-sm font-medium mb-1">Describe your setup</label>
          <p className="text-xs text-[var(--muted)] mb-2">
            Answer in 2–3 sentences: What pair? What timeframe? Where is price? What made you interested?
          </p>
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            rows={5}
            placeholder="Example: EUR/USD on the 4H chart. Price just bounced off the daily support level. RSI was oversold at 28. I'm looking to go long with a 10:1 reward-to-risk to the next resistance."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Or upload a chart screenshot</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setImage(f ?? null);
            }}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 file:mr-4 file:rounded file:border-0 file:bg-[var(--accent)] file:px-3 file:py-1 file:text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Compare with plan (optional)</label>
          <select
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
          >
            <option value="">None – general evaluation only</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-white hover:bg-[var(--accent-dim)] disabled:opacity-50"
        >
          {loading ? "Analyzing…" : "Analyze setup"}
        </button>
      </form>

      {result && (
        <div className="space-y-6 max-w-2xl">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 flex items-center gap-4">
            <div className="text-3xl font-bold text-[var(--accent)]">{result.rating.letter}</div>
            {result.rating.score != null && (
              <div className="text-xl text-[var(--muted)]">{result.rating.score}/10</div>
            )}
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
            <div
              className="prose prose-invert prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: renderAnalysis(result.analysis) }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
