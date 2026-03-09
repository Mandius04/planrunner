import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import JournalAnalysis from "@/components/JournalAnalysis";

export default async function TradeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const { id } = await params;
  const trade = await prisma.trade.findFirst({
    where: { id, userId: session.user.id },
    include: { plan: true },
  });
  if (!trade) notFound();

  return (
    <div>
      <Link href="/journal" className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]">
        ← Journal
      </Link>
      <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl font-bold">{trade.symbol} · {trade.side}</h1>
            <p className="text-[var(--muted)]">
              {trade.entryTime.toLocaleString()} → {trade.exitTime.toLocaleString()}
            </p>
          </div>
          <div className="text-right">
            <p className={`text-xl font-bold ${trade.pnl >= 0 ? "text-[var(--accent)]" : "text-[var(--danger)]"}`}>
              {trade.pnl >= 0 ? "+" : ""}{trade.pnl.toFixed(2)} ({trade.pnlPercent != null ? (trade.pnlPercent >= 0 ? "+" : "") + trade.pnlPercent.toFixed(2) : "—"}%)
            </p>
            <p className="text-sm text-[var(--muted)]">
              Entry {trade.entryPrice} → Exit {trade.exitPrice} · Qty {trade.quantity}
            </p>
          </div>
        </div>
        {trade.plan && (
          <p className="text-sm text-[var(--accent)] mb-2">
            Plan: {trade.plan.name} · {trade.followedPlan ? "Followed plan ✓" : "Deviated from plan"}
          </p>
        )}
        {trade.notes && (
          <p className="text-[var(--muted)] mb-4">{trade.notes}</p>
        )}
      </div>
      <div className="mt-6">
        <JournalAnalysis tradeId={trade.id} cachedAnalysis={trade.aiAnalysis} />
      </div>
    </div>
  );
}
