import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const plans = await prisma.tradePlan.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { trades: true } } },
  });
  return NextResponse.json(plans);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { name, description, symbol, assetClass, entryRules, exitRules, riskPercent } = body;
  if (!name || !entryRules || !exitRules) {
    return NextResponse.json({ error: "Name, entry rules, and exit rules required" }, { status: 400 });
  }
  const plan = await prisma.tradePlan.create({
    data: {
      userId: session.user.id,
      name,
      description: description || null,
      symbol: symbol || null,
      assetClass: assetClass || null,
      entryRules: typeof entryRules === "string" ? entryRules : JSON.stringify(entryRules),
      exitRules: typeof exitRules === "string" ? exitRules : JSON.stringify(exitRules),
      riskPercent: riskPercent != null ? Number(riskPercent) : null,
    },
  });
  return NextResponse.json(plan);
}
