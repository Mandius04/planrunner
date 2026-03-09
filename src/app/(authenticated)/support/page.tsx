"use client";

import { useState, useRef, useEffect } from "react";

const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@planrunner.app";

export default function SupportPage() {
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim() || loading) return;
    const userMsg = message.trim();
    setMessage("");
    setError("");
    setHistory((h) => [...h, { role: "user", content: userMsg }]);
    setLoading(true);
    try {
      const res = await fetch("/api/support/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg, history }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setHistory((h) => [...h, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const mailto = `mailto:${SUPPORT_EMAIL}?subject=PlanRunner%20Support`;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">Support</h1>
      <p className="text-[var(--muted)] mb-6">
        Ask about features, how to use the app, or troubleshooting. For bugs or malfunctions, email us directly.
      </p>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] mb-8 overflow-hidden">
        <div className="p-4 border-b border-[var(--border)]">
          <p className="text-sm font-medium text-[var(--accent)]">Support</p>
          <p className="text-xs text-[var(--muted)]">Ask anything about PlanRunner</p>
        </div>
        <div className="h-64 overflow-y-auto p-4 space-y-4">
          {history.length === 0 && (
            <p className="text-sm text-[var(--muted)]">
              Try: &quot;How do I log a trade?&quot; or &quot;What does the Market Analyzer do?&quot;
            </p>
          )}
          {history.map((h, i) => (
            <div
              key={i}
              className={`flex ${h.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                  h.role === "user"
                    ? "bg-[var(--accent)]/20 text-[var(--foreground)]"
                    : "bg-[var(--border)]/40 text-[var(--foreground)]"
                }`}
              >
                {h.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-lg px-3 py-2 text-sm bg-[var(--border)]/40 text-[var(--muted)]">
                Thinking…
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        <form onSubmit={handleSend} className="p-4 border-t border-[var(--border)]">
          {error && <p className="text-sm text-[var(--danger)] mb-2">{error}</p>}
          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask a question…"
              disabled={loading}
              className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-dim)] disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className="text-lg font-semibold mb-2">Email support</h2>
        <p className="text-sm text-[var(--muted)] mb-4">
          For bugs or issues we can&apos;t help with here, email us directly.
        </p>
        <a
          href={mailto}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2 text-sm hover:bg-[var(--card-hover)] hover:border-[var(--muted)] transition-colors"
        >
          <svg className="w-5 h-5 text-[var(--muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          Email {SUPPORT_EMAIL}
        </a>
      </div>
    </div>
  );
}
