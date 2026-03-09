import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import OpenAI from "openai";
import {
  fetchMarketData,
  computeStructure,
  type AssetClass,
} from "@/lib/market-data";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const avKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!avKey) {
    return NextResponse.json(
      { error: "Alpha Vantage API key not set. Add ALPHA_VANTAGE_API_KEY to .env. Get a free key at alphavantage.co" },
      { status: 503 }
    );
  }

  if (!openai) {
    return NextResponse.json(
      { error: "OpenAI API key not set. Add OPENAI_API_KEY to .env for AI bias analysis." },
      { status: 503 }
    );
  }

  const { assetClass, instrumentId } = await req.json();
  if (!assetClass || !instrumentId) {
    return NextResponse.json({ error: "assetClass and instrumentId required" }, { status: 400 });
  }

  if (!["forex", "futures", "commodities"].includes(assetClass)) {
    return NextResponse.json({ error: "assetClass must be forex, futures, or commodities" }, { status: 400 });
  }

  try {
    const { bars, symbol } = await fetchMarketData(avKey, assetClass as AssetClass, instrumentId);
    const structure = computeStructure(bars);
    const last10 = bars.slice(-10).map((b) => ({
      date: b.date,
      o: b.open,
      h: b.high,
      l: b.low,
      c: b.close,
    }));

    const recentRange = structure.recentHigh - structure.recentLow;
    const dailyRangePct = structure.recentLow > 0 ? (recentRange / structure.recentLow) * 100 : 0;

    const prompt = `You are an expert multi-timeframe technical analyst. Analyze this market data and give a concise, actionable bias report for both swing traders and scalpers.

**Instrument:** ${symbol}
**Asset class:** ${assetClass}
**Structure summary:** ${structure.summary}
**Raw bias from structure:** ${structure.bias}
**Key levels:** Recent high ${structure.recentHigh.toFixed(4)}, recent low ${structure.recentLow.toFixed(4)}, current price ${structure.current.toFixed(4)}
**Recent 20-bar range:** ${recentRange.toFixed(4)} (${dailyRangePct.toFixed(2)}%)

**Last 10 daily closes:**
${JSON.stringify(last10, null, 0)}

Respond in this exact structure (use markdown):

## Bias
[Bullish / Neutral / Bearish] – one line explanation.

## Conviction
[1–10] and one sentence why.

## High-to-mid timeframe view
2–3 sentences on daily structure, key levels, and what would need to break for the bias to flip.

## Low timeframe / Scalper view
2–3 sentences for scalpers: typical intraday range expectation from recent volatility, key scalp levels (round numbers, structure highs/lows), session considerations (London/NY), and how to align scalps with the higher TF bias. Mention that this is inferred from daily data.

## What to watch
- 2–3 concrete things (price levels, structure breaks, confluence zones) that would confirm or invalidate the bias.

## One-liner
A single sentence summary for quick reference.

Be direct. Total under 280 words.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 800,
    });
    const analysis = completion.choices[0]?.message?.content?.trim() ?? "";

    return NextResponse.json({
      symbol,
      assetClass,
      structure: {
        recentHigh: structure.recentHigh,
        recentLow: structure.recentLow,
        current: structure.current,
        swing: structure.swing,
        rawBias: structure.bias,
      },
      analysis,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Market data or AI analysis failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
