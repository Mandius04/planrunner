"use client";

import { useState, useMemo } from "react";

type TradeForCalendar = { pnl: number; exitTime: Date | string };

type Props = {
  trades: TradeForCalendar[];
};

function toDate(d: Date | string): Date {
  return typeof d === "string" ? new Date(d) : d;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function JournalCalendar({ trades }: Props) {
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const dailyPnl = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of trades) {
      const key = formatDateKey(toDate(t.exitTime));
      map.set(key, (map.get(key) ?? 0) + t.pnl);
    }
    return map;
  }, [trades]);

  const weeklySummary = useMemo(() => {
    const weeks: { weekStart: string; pnl: number; count: number }[] = [];
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const firstKey = formatDateKey(first);
    const d = new Date(first);
    while (d <= last) {
      const mon = (d.getDay() + 6) % 7;
      const weekStart = new Date(d);
      weekStart.setDate(weekStart.getDate() - mon);
      const key = formatDateKey(weekStart);
      let pnl = 0;
      let count = 0;
      for (let i = 0; i < 7; i++) {
        const day = new Date(weekStart);
        day.setDate(day.getDate() + i);
        if (day.getMonth() === month) {
          const dayKey = formatDateKey(day);
          pnl += dailyPnl.get(dayKey) ?? 0;
        }
      }
      for (const t of trades) {
        const td = toDate(t.exitTime);
        if (td.getFullYear() !== year || td.getMonth() !== month) continue;
        const tdMon = (td.getDay() + 6) % 7;
        const tdSun = new Date(td);
        tdSun.setDate(td.getDate() - tdMon);
        if (formatDateKey(tdSun) === key) count += 1;
      }
      weeks.push({ weekStart: key, pnl, count });
      d.setDate(d.getDate() + 7);
    }
    return weeks.filter((w) => w.weekStart >= firstKey);
  }, [viewDate, dailyPnl, trades]);

  const { grid, year, month } = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const startPad = (first.getDay() + 6) % 7;
    const daysInMonth = last.getDate();
    const cells: { day: number | null; pnl: number | null }[] = [];
    for (let i = 0; i < startPad; i++) cells.push({ day: null, pnl: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push({ day: d, pnl: dailyPnl.get(key) ?? null });
    }
    return { grid: cells, year, month };
  }, [viewDate, dailyPnl]);

  function formatDateKey(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function prevMonth() {
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }

  function nextMonth() {
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  const monthLabel = new Date(year, month).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 flex-1 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-[var(--foreground)]">Daily P&L</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevMonth}
              className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--border)]/40 hover:text-[var(--foreground)] transition-colors"
              aria-label="Previous month"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="min-w-[160px] text-center text-sm font-medium text-[var(--foreground)]">{monthLabel}</span>
            <button
              type="button"
              onClick={nextMonth}
              className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--border)]/40 hover:text-[var(--foreground)] transition-colors"
              aria-label="Next month"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-px text-center text-[11px] font-medium text-[var(--muted)] uppercase tracking-wider">
          {WEEKDAYS.map((w, i) => (
            <div key={i} className="py-2">
              {w}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 mt-1">
          {grid.map((cell, i) => (
            <div
              key={i}
              className={`aspect-square min-h-[44px] rounded-lg flex flex-col items-center justify-center text-sm ${
                cell.day === null
                  ? "bg-transparent"
                  : cell.pnl === null
                    ? "bg-[var(--border)]/20"
                    : cell.pnl > 0
                      ? "bg-emerald-500/15 text-emerald-500"
                      : cell.pnl < 0
                        ? "bg-red-500/15 text-red-400"
                        : "bg-[var(--border)]/20 text-[var(--muted)]"
              }`}
            >
              {cell.day !== null && (
                <>
                  <span className="text-[var(--foreground)]/70 font-medium">{cell.day}</span>
                  {cell.pnl !== null && (
                    <span className="font-semibold text-[11px] mt-0.5">
                      {cell.pnl > 0 ? "+" : ""}{cell.pnl.toFixed(0)}
                    </span>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 w-full lg:w-52 flex-shrink-0 shadow-sm">
        <h3 className="text-xs font-semibold text-[var(--muted)] mb-4 uppercase tracking-wider">
          Weekly summary
        </h3>
        <div className="space-y-2">
          {weeklySummary.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No trades this month</p>
          ) : (
            weeklySummary.map((w) => (
              <div
                key={w.weekStart}
                className="rounded-lg bg-[var(--background)]/50 px-3 py-2.5 border border-[var(--border)]/50"
              >
                <p
                  className={`text-sm font-semibold ${
                    w.pnl > 0 ? "text-emerald-500" : w.pnl < 0 ? "text-red-400" : "text-[var(--muted)]"
                  }`}
                >
                  {w.pnl >= 0 ? "+" : ""}${w.pnl.toFixed(2)}
                </p>
                <p className="text-[11px] text-[var(--muted)] mt-0.5">{w.count} trades</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
