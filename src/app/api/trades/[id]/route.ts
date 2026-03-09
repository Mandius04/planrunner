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
  const trade = await prisma.trade.findFirst({
    where: { id, userId: session.user.id },
    include: { plan: true },
  });
  if (!trade) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(trade);
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const trade = await prisma.trade.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!trade) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await req.json();
  const updated = await prisma.trade.update({
    where: { id },
    data: {
      ...(body.notes != null && { notes: body.notes }),
      ...(body.followedPlan != null && { followedPlan: body.followedPlan }),
      ...(body.aiAnalysis != null && { aiAnalysis: body.aiAnalysis }),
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
  const trade = await prisma.trade.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!trade) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.trade.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
