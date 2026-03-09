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
  try {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!openai) {
    return NextResponse.json(
      { error: "OpenAI API key not configured. Add OPENAI_API_KEY to .env" },
      { status: 503 }
    );
  }

  let imageBase64: string | null = null;
  let textInput: string | null = null;
  let planId: string | null = null;

  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    const file = formData.get("image") as File | null;
    if (file) {
      const buf = await file.arrayBuffer();
      imageBase64 = Buffer.from(buf).toString("base64");
    }
    const pid = formData.get("planId");
    planId = pid && typeof pid === "string" ? pid : null;
  } else {
    const body = await req.json().catch(() => ({}));
    if (body.image) {
      imageBase64 = String(body.image).replace(/^data:image\/\w+;base64,/, "");
    }
    if (body.text && typeof body.text === "string") {
      textInput = body.text.trim();
    }
    planId = body.planId || null;
  }

  if (!imageBase64 && !textInput) {
    return NextResponse.json({ error: "image or text required" }, { status: 400 });
  }

  let plan: { name: string; entryRules: string; exitRules: string; description: string | null } | null = null;
  if (planId) {
    const p = await prisma.tradePlan.findFirst({
      where: { id: planId, userId: session.user.id },
    });
    if (p) plan = { name: p.name, entryRules: p.entryRules, exitRules: p.exitRules, description: p.description };
  }

  const [aiCtx, journalCtx] = await Promise.all([
    getAiContext(session.user.id),
    getJournalContext(session.user.id),
  ]);
  const journalMemory = journalCtx ? `\n\n**${journalCtx}**` : "";
  let propFirmId: string | null = null;
  if (aiCtx?.preferences) {
    try {
      const p = JSON.parse(aiCtx.preferences) as { propFirmId?: string };
      propFirmId = p.propFirmId || null;
    } catch {}
  }
  const pfCtx = getPropFirmContextForUser(propFirmId);
  const propFirmMemory = pfCtx ? `\n\n**Prop firm rules (reference when relevant):** ${pfCtx.slice(0, 400)}` : "";
  const strategyAiContext =
    aiCtx?.strategySummary && aiCtx?.lastStrategyAt
      ? `
**Strategy AI context:** The user recently discussed a strategy in Strategy AI. Summary:
${aiCtx.strategySummary.slice(0, 400)}

**Important:** In your "Strategy alignment" section, explicitly ask: "Is this setup using the strategy you discussed in Strategy AI? If yes, how does it align? If not, which strategy is this?"
`
      : "";

  const planContext = plan
    ? `
**Trader's strategy/plan to evaluate against:**
- Plan name: ${plan.name}
${plan.description ? `- Description: ${plan.description}` : ""}
- Entry rules: ${plan.entryRules.slice(0, 600)}
- Exit rules: ${plan.exitRules.slice(0, 600)}

Evaluate the setup against these rules. Does it align? What matches, what doesn't?`
    : `
No strategy provided. Evaluate the setup on general technical merit (structure, confluence, risk/reward).`;

  const imageGuidance = imageBase64
    ? `
**CRITICAL – Reading the chart:** Distinguish between (a) TRADER'S ANNOTATIONS and (b) ACTUAL PRICE STRUCTURE. Horizontal lines, rectangles, fib tools, order blocks, FVGs—these are often the trader's drawings/overlays. Do NOT assume every line is a real support/resistance zone. Focus on: candle bodies, wicks, where price actually reacted (touched and bounced), swing highs/lows formed by real candles. If a long line or rectangle looks like a charting tool rather than price structure, say so. Evaluate whether the trader's annotations align with actual price action or are arbitrary.`
    : "";

  const textGuidance = textInput
    ? `
**CRITICAL – Don't echo the trader:** Do NOT just repeat or paraphrase what they said. Add your own analysis. Challenge assumptions. Point out blind spots: What could go wrong? Is the R:R realistic? What confluence is missing? Is the entry premature or late? Be a critical coach—push back if something is weak or overextended.`
    : "";

  const prompt = `You are an expert swing/position trader with deep chart-reading and critical-analysis skills. Analyze this trade setup.

${textInput ? `**Trader's description:**\n${textInput}\n\n` : ""}${strategyAiContext}${planContext}${journalMemory}${propFirmMemory}${imageGuidance}${textGuidance}

Respond in this exact format (use markdown):

## What I see
2–4 sentences: instrument, timeframe, actual price structure (HH/HL or LH/LL from candles), real support/resistance where price reacted—not just drawn lines. If there are charting tools or annotations, note whether they align with real price action.

## Rating
- **Letter grade:** [B / B+ / A- / A / A+] – one grade only
- **Score (1–10):** [number] – one number only

## Strategy alignment
${plan ? "Does this setup match the trader's rules above? What aligns, what doesn't? Be specific." : ""}${strategyAiContext ? " Also ask if this setup uses the strategy they discussed in Strategy AI—and how it aligns." : ""}${!plan && !strategyAiContext ? "N/A – no strategy provided." : ""}

## Summary
One sentence: take the trade, pass, or wait – and why. Include one specific risk or caveat if relevant.`;

  const content: Array<{ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } }> = [
    { type: "text", text: prompt },
  ];
  if (imageBase64) {
    content.push({
      type: "image_url",
      image_url: { url: `data:image/jpeg;base64,${imageBase64}` },
    });
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content }],
    max_tokens: 700,
  });

  const analysis = completion.choices[0]?.message?.content?.trim() ?? "";

  // Parse rating for structured response
  const letterMatch = analysis.match(/\*\*Letter grade:\*\*\s*\[?\s*([A-B][+-]?)\s*\]?/i);
  const scoreMatch = analysis.match(/\*\*Score \(1–10\):\*\*\s*\[?\s*(\d+)\s*\]?/);
  const letterGrade = letterMatch?.[1] ?? "—";
  const numericScore = scoreMatch ? parseInt(scoreMatch[1], 10) : null;

  return NextResponse.json({
    analysis,
    rating: { letter: letterGrade, score: numericScore },
  });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Analysis failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
