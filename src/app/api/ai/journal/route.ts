import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAiContext, getJournalContext } from "@/lib/ai-context";
import { getPropFirmContextForUser } from "@/lib/prop-firms";
import OpenAI from "openai";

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
  const { tradeId } = await req.json();
  if (!tradeId) return NextResponse.json({ error: "tradeId required" }, { status: 400 });
  const trade = await prisma.trade.findFirst({
    where: { id: tradeId, userId: session.user.id },
    include: { plan: true },
  });
  if (!trade) return NextResponse.json({ error: "Trade not found" }, { status: 404 });

  const [aiCtx, journalCtx] = await Promise.all([
    getAiContext(session.user.id),
    getJournalContext(session.user.id),
  ]);
  let propFirmId: string | null = null;
  if (aiCtx?.preferences) {
    try {
      const p = JSON.parse(aiCtx.preferences) as { propFirmId?: string };
      propFirmId = p.propFirmId || null;
    } catch {}
  }
  const propFirmCtx = getPropFirmContextForUser(propFirmId);

  const prompt = `You are an expert trading psychologist and performance coach. Analyze this closed trade and give concise, actionable feedback.
${journalCtx ? `\n**Trader's journal context:** ${journalCtx}\n` : ""}
${propFirmCtx ? `**Prop firm rules (reference when relevant):** ${propFirmCtx.slice(0, 400)}\n` : ""}

Trade data:
- Symbol: ${trade.symbol}
- Side: ${trade.side}
- Entry: ${trade.entryPrice} @ ${trade.entryTime.toISOString()}
- Exit: ${trade.exitPrice} @ ${trade.exitTime.toISOString()}
- P&L: ${trade.pnl.toFixed(2)} (${trade.pnlPercent?.toFixed(2)}%)
- Followed plan: ${trade.followedPlan ? "Yes" : "No"}
${trade.plan ? `- Plan: ${trade.plan.name}` : ""}
${trade.notes ? `- Trader notes: ${trade.notes}` : ""}

Respond with:
1. **Execution** – Did they follow their plan? Any red flags?
2. **Psychology** – Possible emotional drivers (FOMO, revenge, overtrading).
3. **Edge** – One concrete improvement (entry timing, size, exit, or rule adherence).
4. **One-liner** – A short mantra or reminder for next time.

Keep the total response under 250 words. Use markdown. Be direct and constructive.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 500,
  });
  const analysis = completion.choices[0]?.message?.content?.trim() || "";
  await prisma.trade.update({
    where: { id: trade.id },
    data: { aiAnalysis: analysis },
  });
  return NextResponse.json({ analysis });
}
