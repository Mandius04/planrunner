"use client";

import { useState } from "react";

export default function ResendVerificationButton({ email }: { email: string }) {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleResend() {
    if (!email) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to resend");
        return;
      }
      setSent(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={handleResend}
        disabled={loading || sent}
        className="text-sm text-[var(--muted)] hover:text-[var(--accent)] underline disabled:opacity-50"
      >
        {loading ? "Sending…" : sent ? "Link sent!" : "Resend verification email"}
      </button>
      {error && <p className="text-sm text-[var(--danger)] mt-1">{error}</p>}
    </div>
  );
}
