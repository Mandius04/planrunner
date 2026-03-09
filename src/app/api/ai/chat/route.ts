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
      { error: "OpenAI API key not configured." },
      { status: 503 }
    );
  }

  const { message, planId, history } = await req.json();
  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "message required" }, { status: 400 });
  }

  const [aiCtx, journalCtx] = await Promise.all([
    getAiContext(session.user.id),
    getJournalContext(session.user.id),
  ]);
  const memoryContext = aiCtx?.strategySummary
    ? `\n\n**What I know about this trader (Strategy AI, prior chats):** ${aiCtx.strategySummary.slice(0, 300)}. Reference when relevant.`
    : "";
  const journalMemory = journalCtx ? `\n\n**${journalCtx}**` : "";
  let propFirmId: string | null = null;
  if (aiCtx?.preferences) {
    try {
      const p = JSON.parse(aiCtx.preferences) as { propFirmId?: string };
      propFirmId = p.propFirmId || null;
    } catch {}
  }
  const propFirmMemory = `\n\n**Prop firm rules:** ${getPropFirmContextForUser(propFirmId).slice(0, 500)}. Reference when user asks about FTMO, Apex, Topstep, evaluations, or funded rules.`;

  let planContext = "";
  if (planId) {
    const plan = await prisma.tradePlan.findFirst({
      where: { id: planId, userId: session.user.id },
    });
    if (plan) {
      planContext = `\n\n**Trader's plan to reference:**\n- Name: ${plan.name}\n- Entry rules: ${plan.entryRules.slice(0, 500)}\n- Exit rules: ${plan.exitRules.slice(0, 500)}`;
    }
  }

  const system = `You are an expert trading coach. The trader is charting on TradingView and may ask about setups, levels, confluence, or whether something matches their strategy. Be concise and actionable. Answer in 2–5 sentences unless they ask for more.${planContext}${memoryContext}${journalMemory}${propFirmMemory}`;

  const messages: { role: "user" | "assistant" | "system"; content: string }[] = [{ role: "system", content: system }];
  const hist = Array.isArray(history) ? history.slice(-10) : [];
  for (const h of hist) {
    if (h?.role && h?.content) messages.push({ role: h.role, content: h.content });
  }
  messages.push({ role: "user", content: message });

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    max_tokens: 400,
  });
  const reply = completion.choices[0]?.message?.content?.trim() ?? "";

  return NextResponse.json({ reply });
}
