import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const planId = searchParams.get("planId");
  const where: { userId: string; planId?: string } = { userId: session.user.id };
  if (planId) where.planId = planId;
  const trades = await prisma.trade.findMany({
    where,
    orderBy: { exitTime: "desc" },
    include: { plan: { select: { id: true, name: true } } },
  });
  return NextResponse.json(trades);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const {
    planId,
    symbol,
    side,
    entryPrice,
    exitPrice,
    quantity,
    entryTime,
    exitTime,
    notes,
    followedPlan,
  } = body;
  if (!symbol || side == null || entryPrice == null || exitPrice == null || quantity == null) {
    return NextResponse.json(
      { error: "symbol, side, entryPrice, exitPrice, quantity required" },
      { status: 400 }
    );
  }
  const entry = new Date(entryTime || Date.now());
  const exit = new Date(exitTime || Date.now());
  const pnl = side === "long" ? (exitPrice - entryPrice) * quantity : (entryPrice - exitPrice) * quantity;
  const pnlPercent = ((exitPrice - entryPrice) / entryPrice) * (side === "short" ? -100 : 100);
  const trade = await prisma.trade.create({
    data: {
      userId: session.user.id,
      planId: planId || null,
      symbol,
      side: side === "short" ? "short" : "long",
      entryPrice: Number(entryPrice),
      exitPrice: Number(exitPrice),
      quantity: Number(quantity),
      pnl,
      pnlPercent,
      entryTime: entry,
      exitTime: exit,
      notes: notes || null,
      followedPlan: Boolean(followedPlan),
    },
  });
  return NextResponse.json(trade);
}
