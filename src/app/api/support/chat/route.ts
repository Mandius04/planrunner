import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

import { getPropFirmContext } from "@/lib/prop-firms";

const SITE_CONTEXT = `PlanRunner is a trade plan executor and journal app. Features:
- Plans: Create trade plans with entry/exit rules, risk %, symbol. Link trades to plans.
- Journal: Log trades (symbol, side, entry/exit, quantity, P&L), link to plans, mark "followed plan", get AI analysis.
- Market Analyzer: High TF bias + scalper view for forex, futures, commodities. Needs ALPHA_VANTAGE_API_KEY and OPENAI_API_KEY.
- Setup Review: Upload chart screenshot or describe setup. AI rates it (A–B+) and gives feedback.
- Strategy AI: Paste strategy, get feedback on clarity, edge, prop firm scaling, potential cases.
- Goals: Daily/weekly/monthly/yearly goals. Presets + AI review.
- Chat: AI chat with plan context (popup or /chat page).
- Instruments: Full list including NQ, MNQ, ES, MES, forex, commodities (prop firm assets).
- Prop firms: FTMO, Apex, Topstep, etc. – rules for daily DD, max DD, profit targets. ${getPropFirmContext().slice(0, 600)}

If the user mentions bugs, errors, malfunctions, or "not working", suggest they contact support via email.`;

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!openai) {
    return NextResponse.json({ error: "Support chat unavailable. Add OPENAI_API_KEY." }, { status: 503 });
  }

  const { message, history } = await req.json();
  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "message required" }, { status: 400 });
  }

  const system = `You are a helpful support assistant for PlanRunner. Answer questions about how to use the app, features, and troubleshooting. Be concise and friendly.

${SITE_CONTEXT}

If the user reports a bug, error, or malfunction, or says something "isn't working", acknowledge it and say: "For technical issues or bugs, please email us directly so we can help. Use the 'Email support' section below." Keep answers under 150 words unless they ask for more.`;

  const messages: { role: "user" | "assistant" | "system"; content: string }[] = [
    { role: "system", content: system },
  ];
  const hist = Array.isArray(history) ? history.slice(-8) : [];
  for (const h of hist) {
    if (h?.role && h?.content) messages.push({ role: h.role, content: h.content });
  }
  messages.push({ role: "user", content: message });

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    max_tokens: 350,
  });
  const reply = completion.choices[0]?.message?.content?.trim() ?? "";

  return NextResponse.json({ reply });
}
