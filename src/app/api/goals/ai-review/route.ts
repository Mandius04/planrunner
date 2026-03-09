import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!openai) {
    return NextResponse.json({ error: "OpenAI not configured" }, { status: 503 });
  }

  const { goalsText } = await req.json();
  if (!goalsText || typeof goalsText !== "string") {
    return NextResponse.json({ error: "goalsText required" }, { status: 400 });
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "user",
        content: `You are a trading coach. The trader shared their goals:

---
${goalsText.slice(0, 1500)}
---

Review their goals and give:
1. **Feedback** – Are they realistic? Too aggressive? Missing anything?
2. **Suggestions** – 1–2 specific improvements or additions.
3. **One-liner** – A short reminder or mantra for staying on track.

Be direct and practical. Under 200 words.`,
      },
    ],
    max_tokens: 400,
  });

  const review = completion.choices[0]?.message?.content?.trim() ?? "";
  return NextResponse.json({ review });
}
