import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [trades, plans] = await Promise.all([
    prisma.trade.findMany({
      where: { userId: session.user.id },
      select: { pnl: true, followedPlan: true },
    }),
    prisma.tradePlan.count({ where: { userId: session.user.id } }),
  ]);
  const totalPnl = trades.reduce((s, t) => s + t.pnl, 0);
  const withPlan = trades.filter((t) => t.followedPlan).length;
  const adherence = trades.length ? Math.round((withPlan / trades.length) * 100) : 0;
  return NextResponse.json({
    totalTrades: trades.length,
    totalPnl: Math.round(totalPnl * 100) / 100,
    planAdherencePercent: adherence,
    activePlans: plans,
  });
}
