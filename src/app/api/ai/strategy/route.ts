import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import OpenAI from "openai";
import { getAiContext, upsertAiContext, getJournalContext } from "@/lib/ai-context";
import { getPropFirmContextForUser } from "@/lib/prop-firms";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!openai) {
    return NextResponse.json(
      { error: "OpenAI API key not configured. Add OPENAI_API_KEY to .env" },
      { status: 503 }
    );
  }
  const { strategyText } = await req.json();
  if (!strategyText || typeof strategyText !== "string") {
    return NextResponse.json({ error: "strategyText required" }, { status: 400 });
  }

  const [ctx, journalCtx] = await Promise.all([
    getAiContext(session.user.id),
    getJournalContext(session.user.id),
  ]);
  const memoryContext = ctx?.strategySummary
    ? `\n\n**Previous context (what you've learned about this trader):**\n${ctx.strategySummary}\n\nReference this when relevant—preferences, instruments, style. Be consistent.`
    : "";
  const journalMemory = journalCtx ? `\n\n**${journalCtx}**` : "";
  let propFirmId: string | null = null;
  if (ctx?.preferences) {
    try {
      const p = JSON.parse(ctx.preferences) as { propFirmId?: string };
      propFirmId = p.propFirmId || null;
    } catch {}
  }
  const propFirmMemory = `\n\n**Prop firm rules:** ${getPropFirmContextForUser(propFirmId).slice(0, 800)}. Use when discussing scaling, evaluation, or funded account rules.`;

  const prompt = `You are an expert trading coach and strategist. Review this trading strategy/rules and give structured feedback.${memoryContext}${journalMemory}${propFirmMemory}

Strategy or rules (as described by the trader):
---
${strategyText.slice(0, 3000)}
---

Respond with markdown in these sections:

1. **Clarity** – Is the strategy well-defined? What's ambiguous (entry, exit, size)?
2. **Edge & Risk** – Does it define an edge? Is risk per trade and max drawdown addressed?
3. **Execution** – Can it be followed mechanically? What could cause discipline breakdowns?
4. **Prop firm scaling plan** – How this strategy could work for prop firm evaluations and funded accounts: risk per phase, daily/weekly drawdown limits, profit targets vs drawdown rules, and how to adapt position size across evaluation → funded → scaling milestones.
5. **Potential cases for trading** – 2–4 specific market conditions or setups where this strategy would apply: e.g. trending vs ranging, session/timeframe, volatility level, or instrument-specific scenarios.
6. **Improvements** – 2–3 specific changes to make the plan more executable and robust.
7. **Summary** – One paragraph verdict: strong / needs work / too vague, and the single most important next step.

Be direct and practical. Total response under 550 words.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 1000,
  });
  const analysis = completion.choices[0]?.message?.content?.trim() || "";

  // Save condensed summary for cross-feature memory (async, non-blocking)
  try {
    const summaryRes = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: `Condense this strategy analysis and the original strategy into a brief memory (under 150 words) for future AI features: key instruments, style, rules, and preferences. Original strategy: "${strategyText.slice(0, 800)}"\n\nAnalysis:\n${analysis.slice(0, 800)}`,
        },
      ],
      max_tokens: 200,
    });
    const summary = summaryRes.choices[0]?.message?.content?.trim();
    if (summary) {
      await upsertAiContext(session.user.id, {
        strategySummary: summary,
        lastStrategyRaw: strategyText.slice(0, 500),
      });
    }
  } catch {
    // ignore—memory is non-critical
  }

  return NextResponse.json({ analysis });
}
