"use client";

import { useState, useEffect } from "react";

type Goal = {
  id: string;
  type: string;
  metric: string;
  target: number;
  label: string | null;
  isPreset: boolean;
  aiReview: string | null;
};

type Preset = { type: string; metric: string; target: number; label: string };

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [presets, setPresets] = useState<Preset[]>([]);
  const [customText, setCustomText] = useState("");
  const [aiReview, setAiReview] = useState("");
  const [loadingReview, setLoadingReview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/goals")
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) {
          throw new Error(data.error || `Error ${r.status}`);
        }
        setError("");
        setGoals(data.goals || []);
        setPresets(data.presets || []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load goals"));
  }, []);

  async function removeGoal(id: string) {
    const res = await fetch(`/api/goals/${id}`, { method: "DELETE" });
    if (res.ok) setGoals((g) => g.filter((x) => x.id !== id));
  }

  async function addPreset(preset: Preset) {
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: preset.type,
          metric: preset.metric,
          target: preset.target,
          label: preset.label,
          isPreset: true,
        }),
      });
      if (!res.ok) throw new Error("Failed to add");
      const goal = await res.json();
      setGoals((g) => [goal, ...g]);
    } catch {
      setError("Failed to add goal");
    } finally {
      setSaving(false);
    }
  }

  async function getAiReview() {
    if (!customText.trim()) return;
    setError("");
    setLoadingReview(true);
    setAiReview("");
    try {
      const res = await fetch("/api/goals/ai-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalsText: customText }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setAiReview(data.review || "");
    } catch {
      setError("AI review failed");
    } finally {
      setLoadingReview(false);
    }
  }

  async function saveCustom(includeReview: boolean) {
    if (!customText.trim()) return;
    setError("");
    setSaving(true);
    try {
      let review = "";
      if (includeReview) {
        const reviewRes = await fetch("/api/goals/ai-review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ goalsText: customText }),
        });
        const reviewData = await reviewRes.json();
        review = reviewData.review || "";
      }

      const label = customText.trim().slice(0, 200);
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "weekly",
          metric: "custom",
          target: 1,
          label: includeReview ? "Custom goals (with review)" : label,
          isPreset: false,
          aiReview: review || null,
        }),
      });
      if (!res.ok) throw new Error("Failed to save");
      const goal = await res.json();
      setGoals((g) => [goal, ...g]);
      setCustomText("");
      setAiReview("");
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  const grouped = ["daily", "weekly", "monthly", "yearly"].map((t) => ({
    type: t,
    presets: presets.filter((p) => p.type === t),
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Goals</h1>
      <p className="text-[var(--muted)] mb-6">
        Set daily, weekly, monthly, and yearly goals. Use presets or describe your own and get feedback.
      </p>

      {error && <p className="text-sm text-[var(--danger)] mb-4">{error}</p>}

      <div className="space-y-8 max-w-2xl">
        <div>
          <h2 className="text-lg font-semibold mb-3">Preset goals</h2>
          <p className="text-sm text-[var(--muted)] mb-4">
            Click to add. You can edit or remove them later.
          </p>
          {grouped.map((g) => (
            <div key={g.type} className="mb-4">
              <p className="text-xs uppercase tracking-wider text-[var(--muted)] mb-2">{g.type}</p>
              <div className="flex flex-wrap gap-2">
                {g.presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => addPreset(p)}
                    disabled={saving}
                    className="rounded-lg border border-[var(--border)] px-3 py-2 text-sm hover:bg-[var(--card)] hover:border-[var(--accent)]/50 transition-colors disabled:opacity-50"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-3">Write your own</h2>
          <p className="text-sm text-[var(--muted)] mb-4">
            Describe your goals in plain English. Save directly or get feedback first.
          </p>
          <textarea
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            rows={4}
            placeholder="Example: I want to max 3 trades per day, journal every trade, and keep 80% plan adherence weekly. Monthly I aim for positive P&L."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 mb-3"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => saveCustom(false)}
              disabled={saving || !customText.trim()}
              className="rounded-lg border border-[var(--border)] px-4 py-2 hover:bg-[var(--card)] hover:border-[var(--muted)] disabled:opacity-50"
            >
              Save
            </button>
            <button
              type="button"
              onClick={getAiReview}
              disabled={loadingReview || !customText.trim()}
              className="rounded-lg border border-[var(--border)] px-4 py-2 hover:bg-[var(--card)] disabled:opacity-50"
            >
              {loadingReview ? "Reviewing…" : "Get review"}
            </button>
            <button
              type="button"
              onClick={() => saveCustom(true)}
              disabled={saving || !customText.trim()}
              className="rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-white hover:bg-[var(--accent-dim)] disabled:opacity-50"
            >
              Review & save
            </button>
          </div>
          {aiReview && (
            <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
              <p className="text-sm font-medium mb-2">Feedback</p>
              <p className="text-sm text-[var(--muted)] whitespace-pre-wrap">{aiReview}</p>
            </div>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-3">Your saved goals</h2>
          {goals.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No goals yet. Add presets or describe your own.</p>
          ) : (
            <ul className="space-y-2">
              {goals.map((g) => (
                <li
                  key={g.id}
                  className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 flex justify-between items-start"
                >
                  <div>
                    <p className="font-medium">{g.label || `${g.type} – ${g.metric}`}</p>
                    <p className="text-xs text-[var(--muted)]">
                      {g.type}
                      {g.metric !== "custom" && ` · target: ${g.target} ${g.metric.replace(/_/g, " ")}`}
                    </p>
                    {g.aiReview && (
                      <p className="text-xs text-[var(--muted)] mt-1 line-clamp-2">{g.aiReview}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-1 rounded bg-[var(--border)]/50">{g.type}</span>
                    <button
                      type="button"
                      onClick={() => removeGoal(g.id)}
                      className="text-xs text-[var(--danger)] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
