import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PRESET_GOALS = [
  { type: "daily", metric: "trades_count", target: 3, label: "Max 3 trades per day" },
  { type: "daily", metric: "journal_entries", target: 1, label: "Journal every day" },
  { type: "weekly", metric: "trades_count", target: 10, label: "Max 10 trades per week" },
  { type: "weekly", metric: "adherence", target: 80, label: "80% plan adherence (weekly)" },
  { type: "weekly", metric: "pnl", target: 0, label: "Positive weekly P&L" },
  { type: "monthly", metric: "trades_count", target: 40, label: "Max 40 trades per month" },
  { type: "monthly", metric: "adherence", target: 85, label: "85% plan adherence (monthly)" },
  { type: "monthly", metric: "pnl", target: 0, label: "Positive monthly P&L" },
  { type: "yearly", metric: "adherence", target: 90, label: "90% plan adherence (yearly)" },
  { type: "yearly", metric: "pnl", target: 0, label: "Profitable year" },
];

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (!prisma.goal) {
      return NextResponse.json(
        { error: "Prisma client out of date. Stop the dev server, run 'npx prisma generate', then restart." },
        { status: 500 }
      );
    }

    const goals = await prisma.goal.findMany({
      where: { userId: session.user.id },
      orderBy: [{ type: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({
      goals,
      presets: PRESET_GOALS,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Database error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { type, metric, target, label, isPreset, aiReview } = body;

  if (!type || !metric || target == null) {
    return NextResponse.json({ error: "type, metric, target required" }, { status: 400 });
  }

  if (!["daily", "weekly", "monthly", "yearly"].includes(type)) {
    return NextResponse.json({ error: "type must be daily, weekly, monthly, or yearly" }, { status: 400 });
  }

  const goal = await prisma.goal.create({
    data: {
      userId: session.user.id,
      type,
      metric,
      target: parseFloat(String(target)),
      label: label || null,
      isPreset: !!isPreset,
      aiReview: aiReview || null,
    },
  });

  return NextResponse.json(goal);
}
