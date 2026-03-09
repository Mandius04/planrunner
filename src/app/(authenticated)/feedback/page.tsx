"use client";

import { useState } from "react";

const FEEDBACK_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@planrunner.app";

export default function FeedbackPage() {
  const [type, setType] = useState<"feature" | "bug" | "general">("feature");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const subject = type === "feature" ? "Feature request" : type === "bug" ? "Bug report" : "Feedback";
  const mailto = `mailto:${FEEDBACK_EMAIL}?subject=PlanRunner%20${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    window.location.href = mailto;
    setSent(true);
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-2">Feedback</h1>
      <p className="text-[var(--muted)] mb-6">
        Request a feature, report a bug, or share your thoughts. We read every message.
      </p>

      {sent ? (
        <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/5 p-6">
          <p className="text-sm font-medium text-[var(--accent)]">Your email client should have opened.</p>
          <p className="text-sm text-[var(--muted)] mt-1">If not, send to {FEEDBACK_EMAIL}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
          <div>
            <label className="block text-sm font-medium mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "feature" | "bug" | "general")}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
            >
              <option value="feature">Feature request</option>
              <option value="bug">Bug report</option>
              <option value="general">General feedback</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              required
              placeholder={
                type === "feature"
                  ? "Describe the feature you'd like and how it would help you."
                  : type === "bug"
                  ? "Describe the bug, what you were doing, and what you expected."
                  : "Share your thoughts..."
              }
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dim)]"
          >
            Send via email
          </button>
        </form>
      )}
    </div>
  );
}
