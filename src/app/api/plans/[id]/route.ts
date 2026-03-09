import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const plan = await prisma.tradePlan.findFirst({
    where: { id, userId: session.user.id },
    include: { trades: true },
  });
  if (!plan) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(plan);
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  const plan = await prisma.tradePlan.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!plan) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const updated = await prisma.tradePlan.update({
    where: { id },
    data: {
      ...(body.name != null && { name: body.name }),
      ...(body.description != null && { description: body.description }),
      ...(body.symbol != null && { symbol: body.symbol }),
      ...(body.assetClass != null && { assetClass: body.assetClass }),
      ...(body.entryRules != null && {
        entryRules: typeof body.entryRules === "string" ? body.entryRules : JSON.stringify(body.entryRules),
      }),
      ...(body.exitRules != null && {
        exitRules: typeof body.exitRules === "string" ? body.exitRules : JSON.stringify(body.exitRules),
      }),
      ...(body.riskPercent != null && { riskPercent: Number(body.riskPercent) }),
      ...(body.isActive != null && { isActive: body.isActive }),
    },
  });
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const plan = await prisma.tradePlan.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!plan) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.tradePlan.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
