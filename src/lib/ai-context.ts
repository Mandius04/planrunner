import { prisma } from "@/lib/prisma";

export async function getAiContext(userId: string) {
  return prisma.userAiContext.findUnique({
    where: { userId },
  });
}

export async function getJournalContext(userId: string): Promise<string> {
  const trades = await prisma.trade.findMany({
    where: { userId },
    orderBy: { exitTime: "desc" },
    take: 30,
    select: { symbol: true, side: true, pnl: true, followedPlan: true, notes: true },
  });
  if (trades.length === 0) return "";
  const symbols = Array.from(new Set(trades.map((t) => t.symbol))).join(", ");
  const followed = trades.filter((t) => t.followedPlan).length;
  const totalPnl = trades.reduce((s, t) => s + t.pnl, 0);
  return `Journal context: ${trades.length} recent trades. Symbols: ${symbols}. Plan adherence: ${Math.round((followed / trades.length) * 100)}%. Total P&L: ${totalPnl.toFixed(2)}. Reference when relevant.`;
}

export async function upsertAiContext(
  userId: string,
  data: {
    strategySummary?: string;
    preferences?: string;
    lastStrategyRaw?: string;
  }
) {
  return prisma.userAiContext.upsert({
    where: { userId },
    create: {
      userId,
      ...data,
      lastStrategyAt: data.strategySummary ? new Date() : undefined,
    },
    update: {
      ...data,
      lastStrategyAt: data.strategySummary ? new Date() : undefined,
    },
  });
}
