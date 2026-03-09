import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** GET: list reviews for the public reviews page (no auth required) */
export async function GET() {
  try {
    if (!prisma.review) {
      return NextResponse.json(
        { error: "Prisma client out of date. Run 'npx prisma generate'." },
        { status: 500 }
      );
    }
    const reviews = await prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        stars: true,
        comment: true,
        createdAt: true,
        user: { select: { name: true } },
      },
    });
    return NextResponse.json({
      reviews: reviews.map((r) => ({
        id: r.id,
        stars: r.stars,
        comment: r.comment,
        createdAt: r.createdAt,
        authorName: r.user?.name || "Trader",
      })),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Database error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

/** POST: submit a review (auth required) */
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const stars = typeof body.stars === "number" ? body.stars : parseInt(String(body.stars), 10);
  const comment = typeof body.comment === "string" ? body.comment.trim() || null : null;

  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return NextResponse.json({ error: "stars must be 1–5" }, { status: 400 });
  }

  try {
    if (!prisma.review) {
      return NextResponse.json(
        { error: "Prisma client out of date. Run 'npx prisma generate'." },
        { status: 500 }
      );
    }
    const review = await prisma.review.create({
      data: {
        userId: session.user.id,
        stars,
        comment: comment ?? undefined,
      },
    });
    return NextResponse.json({ id: review.id, stars: review.stars });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Database error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
