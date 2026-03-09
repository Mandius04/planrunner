/**
 * Economic calendar types and data fetching.
 * Set FCSAPI_ACCESS_KEY in .env for live data (fcsapi.com); otherwise uses sample events.
 */

export type ImpactLevel = "high" | "medium" | "low";

export type CalendarEvent = {
  id: string;
  date: string; // ISO date
  time: string; // local or UTC time string
  currency: string;
  country?: string;
  title: string;
  impact: ImpactLevel;
  actual?: string;
  forecast?: string;
  previous?: string;
};

const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "AUD", "CAD", "CHF", "NZD"] as const;
export type CurrencyCode = (typeof CURRENCIES)[number];

export const CURRENCY_OPTIONS: { value: "" | CurrencyCode; label: string }[] = [
  { value: "", label: "All currencies" },
  ...CURRENCIES.map((c) => ({ value: c as CurrencyCode, label: c })),
];

/** Sample events for when no API key is set. */
function getSampleEvents(): CalendarEvent[] {
  const today = new Date();
  const formatDate = (d: Date) => d.toISOString().slice(0, 10);
  const formatTime = (d: Date) => d.toTimeString().slice(0, 5);
  return [
    {
      id: "1",
      date: formatDate(today),
      time: formatTime(new Date(today.getTime() + 8 * 60 * 60 * 1000)),
      currency: "USD",
      country: "US",
      title: "Non-Farm Payrolls",
      impact: "high",
      forecast: "200K",
      previous: "195K",
    },
    {
      id: "2",
      date: formatDate(today),
      time: formatTime(new Date(today.getTime() + 12 * 60 * 60 * 1000)),
      currency: "USD",
      country: "US",
      title: "Core CPI m/m",
      impact: "high",
      forecast: "0.3%",
      previous: "0.2%",
    },
    {
      id: "3",
      date: formatDate(today),
      time: formatTime(new Date(today.getTime() + 6 * 60 * 60 * 1000)),
      currency: "EUR",
      country: "EU",
      title: "ECB Interest Rate Decision",
      impact: "high",
      previous: "4.50%",
    },
    {
      id: "4",
      date: formatDate(today),
      time: formatTime(new Date(today.getTime() + 7 * 60 * 60 * 1000)),
      currency: "GBP",
      country: "UK",
      title: "GDP m/m",
      impact: "medium",
      forecast: "0.1%",
      previous: "0.0%",
    },
    {
      id: "5",
      date: formatDate(new Date(today.getTime() + 86400000)),
      time: "09:30",
      currency: "USD",
      country: "US",
      title: "Retail Sales m/m",
      impact: "high",
      forecast: "0.4%",
      previous: "0.2%",
    },
    {
      id: "6",
      date: formatDate(new Date(today.getTime() + 86400000)),
      time: "12:00",
      currency: "JPY",
      country: "JP",
      title: "BOJ Policy Rate",
      impact: "high",
      previous: "-0.10%",
    },
  ];
}

/** Fetch from FCS API if key is set. */
async function fetchFcsCalendar(
  from: string,
  to: string,
  currency: string,
  highImpactOnly: boolean
): Promise<CalendarEvent[]> {
  const key = process.env.FCSAPI_ACCESS_KEY;
  if (!key) return [];

  const params = new URLSearchParams({
    from,
    to,
    access_key: key,
  });
  if (currency) params.set("symbol", currency);
  if (highImpactOnly) params.set("importance", "2"); // 2 = high in FCS

  const url = `https://fcsapi.com/api-v3/forex/economy_cal?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) return [];

  const data = (await res.json()) as { response?: unknown[] };
  const rows = Array.isArray(data?.response) ? data.response : [];
  return rows.slice(0, 80).map((row: Record<string, unknown>, i: number) => ({
    id: String((row.id as string) ?? `fcs-${i}`),
    date: String(row.date ?? from).slice(0, 10),
    time: String(row.time ?? "00:00").slice(0, 5),
    currency: String(row.currency ?? row.country ?? "USD").toUpperCase(),
    country: row.country != null ? String(row.country) : undefined,
    title: String(row.title ?? row.event ?? "Event"),
    impact: (row.importance ?? row.impact) === 2 || row.importance === "high" ? "high" : (row.importance === 1 ? "medium" : "low"),
    actual: row.actual != null ? String(row.actual) : undefined,
    forecast: row.forecast != null ? String(row.forecast) : undefined,
    previous: row.previous != null ? String(row.previous) : undefined,
  })) as CalendarEvent[];
}

export async function getCalendarEvents(
  from: string,
  to: string,
  currency: "" | CurrencyCode,
  highImpactOnly: boolean
): Promise<CalendarEvent[]> {
  let events = await fetchFcsCalendar(from, to, currency, highImpactOnly);
  if (events.length === 0) events = getSampleEvents();

  let filtered = events;
  if (currency) {
    filtered = filtered.filter((e) => e.currency === currency);
  }
  if (highImpactOnly) {
    filtered = filtered.filter((e) => e.impact === "high");
  }
  filtered.sort((a, b) => {
    const d = a.date.localeCompare(b.date);
    return d !== 0 ? d : (a.time || "").localeCompare(b.time || "");
  });
  return filtered;
}
