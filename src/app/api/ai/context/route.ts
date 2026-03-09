import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAiContext } from "@/lib/ai-context";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ctx = await getAiContext(session.user.id);
  return NextResponse.json({
    strategySummary: ctx?.strategySummary ?? null,
    preferences: ctx?.preferences ?? null,
    lastStrategyAt: ctx?.lastStrategyAt ?? null,
  });
}
