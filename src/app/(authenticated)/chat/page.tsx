"use client";

import { useState, useEffect, useRef } from "react";

export default function StrategyChatPage() {
  const [plans, setPlans] = useState<{ id: string; name: string }[]>([]);
  const [planId, setPlanId] = useState("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/plans")
      .then((r) => r.json())
      .then((data) => setPlans(Array.isArray(data) ? data : []))
      .catch(() => setPlans([]));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setMessages((m) => [...m, { role: "user", content: text }]);
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          planId: planId || null,
          history: messages,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed");
        setMessages((m) => m.slice(0, -1));
        return;
      }
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-h-[600px]">
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-lg font-bold">Chat</h1>
        <a
          href="/chat"
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.preventDefault();
            window.open("/chat", "strategy-chat", "width=420,height=620,scrollbars=yes,resizable=yes");
          }}
          className="text-sm text-[var(--accent)] hover:underline"
        >
          Open in popup window
        </a>
      </div>
      <p className="text-sm text-[var(--muted)] mb-3">
        Chat while charting on TradingView. Select a plan to include your strategy in the context.
      </p>
      <div className="mb-2">
        <select
          value={planId}
          onChange={(e) => setPlanId(e.target.value)}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-sm"
        >
          <option value="">No plan</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 space-y-3 mb-3">
        {messages.length === 0 && (
          <div className="text-sm text-[var(--muted)] space-y-2">
            <p>Ask anything. For example:</p>
            <ul className="list-disc list-inside text-xs space-y-1">
              <li>&ldquo;Does this setup fit my plan?&rdquo;</li>
              <li>&ldquo;Is RSI at 28 oversold enough to buy?&rdquo;</li>
              <li>&ldquo;What level should I use for my stop?&rdquo;</li>
            </ul>
          </div>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`text-sm ${m.role === "user" ? "text-right" : "text-left"}`}
          >
            <span className={`inline-block max-w-[85%] rounded-lg px-3 py-1.5 ${
              m.role === "user"
                ? "bg-[var(--accent)] text-white"
                : "bg-[var(--background)] text-[var(--foreground)]"
            }`}>
              {m.content}
            </span>
          </div>
        ))}
        {loading && (
          <p className="text-sm text-[var(--muted)]">Typing…</p>
        )}
        <div ref={bottomRef} />
      </div>

      {error && <p className="text-sm text-[var(--danger)] mb-1">{error}</p>}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. Does this setup fit my plan? Is RSI 28 oversold enough?"
          disabled={loading}
          className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[var(--accent)] px-3 py-2 text-sm text-white hover:bg-[var(--accent-dim)] disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}
