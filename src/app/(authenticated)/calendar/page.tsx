"use client";

import { useState, useEffect } from "react";
import type { CalendarEvent, CurrencyCode } from "@/lib/economic-calendar";

function ImpactBadge({ impact }: { impact: string }) {
  const isHigh = impact === "high";
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${
        isHigh
          ? "bg-red-500/20 text-red-400"
          : impact === "medium"
            ? "bg-amber-500/20 text-amber-400"
            : "bg-[var(--border)] text-[var(--muted)]"
      }`}
      title={isHigh ? "High impact (red folder)" : impact === "medium" ? "Medium impact" : "Low impact"}
    >
      {impact === "high" ? "High" : impact === "medium" ? "Med" : "Low"}
    </span>
  );
}

export default function NewsCalendarPage() {
  const [currency, setCurrency] = useState<"" | CurrencyCode>("");
  const [highImpactOnly, setHighImpactOnly] = useState(false);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    const today = new Date();
    const from = today.toISOString().slice(0, 10);
    const to = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const params = new URLSearchParams({ from, to });
    if (currency) params.set("currency", currency);
    if (highImpactOnly) params.set("highImpactOnly", "true");

    fetch(`/api/calendar?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setEvents(data.events ?? []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load calendar"))
      .finally(() => setLoading(false));
  }, [currency, highImpactOnly]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">News calendar</h1>
      <p className="text-[var(--muted)] mb-6">
        Upcoming economic events. Filter by currency or show only high-impact (red folder) events.
      </p>

      <div className="flex flex-wrap items-center gap-4 mb-6 p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]">
        <div>
          <label className="block text-xs font-medium text-[var(--muted)] mb-1">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency((e.target.value || "") as "" | CurrencyCode)}
            className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm"
          >
            <option value="">All currencies</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="JPY">JPY</option>
            <option value="AUD">AUD</option>
            <option value="CAD">CAD</option>
            <option value="CHF">CHF</option>
            <option value="NZD">NZD</option>
          </select>
        </div>
        <div className="flex items-end gap-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={highImpactOnly}
              onChange={(e) => setHighImpactOnly(e.target.checked)}
              className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]"
            />
            <span className="text-sm">High impact only (red folder)</span>
          </label>
        </div>
      </div>

      {error && <p className="text-sm text-[var(--danger)] mb-4">{error}</p>}
      {loading && <p className="text-sm text-[var(--muted)]">Loading…</p>}

      {!loading && !error && (
        <>
          {events.length === 0 ? (
            <p className="text-[var(--muted)]">No events in this range. Try changing filters or date range.</p>
          ) : (
            <ul className="space-y-3 max-w-2xl">
              {events.map((ev) => (
                <li
                  key={ev.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 flex flex-wrap items-start gap-3"
                >
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-medium text-[var(--muted)]">
                      {ev.date} · {ev.time}
                    </span>
                    <ImpactBadge impact={ev.impact} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="font-medium text-[var(--foreground)]">{ev.title}</span>
                    <span className="ml-2 text-sm text-[var(--muted)]">{ev.currency}</span>
                    {(ev.forecast != null || ev.previous != null || ev.actual != null) && (
                      <p className="text-xs text-[var(--muted)] mt-1">
                        {ev.forecast != null && `Forecast: ${ev.forecast}`}
                        {ev.previous != null && ` · Previous: ${ev.previous}`}
                        {ev.actual != null && ` · Actual: ${ev.actual}`}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
