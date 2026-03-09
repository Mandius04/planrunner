import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getCalendarEvents, CURRENCY_OPTIONS, type CurrencyCode } from "@/lib/economic-calendar";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const currency = (searchParams.get("currency") ?? "") as "" | CurrencyCode;
  const highImpactOnly = searchParams.get("highImpactOnly") === "true";

  const today = new Date();
  const from = searchParams.get("from") ?? today.toISOString().slice(0, 10);
  const toParam = searchParams.get("to");
  const to = toParam ?? new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  try {
    const events = await getCalendarEvents(from, to, currency, highImpactOnly);
    return NextResponse.json({
      events,
      currencies: CURRENCY_OPTIONS,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Calendar failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
