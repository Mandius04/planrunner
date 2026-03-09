import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import PlanForm from "@/components/PlanForm";
import CheckConditions from "@/components/CheckConditions";
import DeletePlanButton from "@/components/DeletePlanButton";

export default async function PlanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const { id } = await params;
  const plan = await prisma.tradePlan.findFirst({
    where: { id, userId: session.user.id },
    include: { trades: { orderBy: { exitTime: "desc" }, take: 20 } },
  });
  if (!plan) notFound();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Link href="/plans" className="text-[var(--muted)] hover:text-[var(--foreground)] text-sm">
          ← Plans
        </Link>
        <DeletePlanButton planId={plan.id} planName={plan.name} />
      </div>
      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <h1 className="text-2xl font-bold mb-4">{plan.name}</h1>
          {plan.description && (
            <p className="text-[var(--muted)] mb-4">{plan.description}</p>
          )}
          <PlanForm plan={plan} />
          <div className="mt-6">
            <CheckConditions planId={plan.id} entryRules={plan.entryRules} exitRules={plan.exitRules} />
          </div>
        </div>
        <div>
          <h2 className="font-semibold mb-3">Recent trades ({plan.trades.length})</h2>
          {plan.trades.length === 0 ? (
            <p className="text-[var(--muted)] text-sm">No trades linked to this plan yet.</p>
          ) : (
            <ul className="space-y-2">
              {plan.trades.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/journal/${t.id}`}
                    className="block rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 text-sm hover:border-[var(--accent)]"
                  >
                    <span className="font-medium">{t.symbol}</span> {t.side} · P&L {t.pnl >= 0 ? "+" : ""}
                    {t.pnl.toFixed(2)} · {t.followedPlan ? "✓ Plan" : "✗ Deviated"}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
