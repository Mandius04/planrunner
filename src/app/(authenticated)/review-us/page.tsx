"use client";

import { useState } from "react";
import Link from "next/link";

export default function ReviewUsPage() {
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const rating = hover || stars;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (stars < 1) return;
    setError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stars, comment: comment.trim() || undefined }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to submit");
      }
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-2">Rate us</h1>
      <p className="text-[var(--muted)] mb-6">
        Your review helps us improve. Rate your experience from 1 to 5 stars.
      </p>

      {sent ? (
        <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/5 p-6">
          <p className="text-sm font-medium text-[var(--accent)]">Thank you.</p>
          <p className="text-sm text-[var(--muted)] mt-1">Your review has been saved and is visible on our reviews page.</p>
          <Link href="/reviews" className="inline-block mt-3 text-sm font-medium text-[var(--accent)] hover:underline">
            See all reviews →
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
          <div>
            <label className="block text-sm font-medium mb-3">Rating</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setStars(n)}
                  onMouseEnter={() => setHover(n)}
                  onMouseLeave={() => setHover(0)}
                  className="p-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                >
                  <svg
                    className={`w-8 h-8 ${
                      n <= rating ? "text-amber-400" : "text-[var(--border)]"
                    }`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </button>
              ))}
            </div>
            <p className="text-xs text-[var(--muted)] mt-2">
              {rating === 0 && "Click to select"}
              {rating === 1 && "Poor"}
              {rating === 2 && "Fair"}
              {rating === 3 && "Good"}
              {rating === 4 && "Very good"}
              {rating === 5 && "Excellent"}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Comment (optional)</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Anything you'd like to add?"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
            />
          </div>
          {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
          <button
            type="submit"
            disabled={stars < 1}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dim)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit review
          </button>
        </form>
      )}
    </div>
  );
}
